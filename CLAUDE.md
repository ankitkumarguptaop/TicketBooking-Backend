# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Backend for a **movie ticket booking platform**, built as a learning/portfolio project in **NestJS + TypeScript + MikroORM** using **Domain-Driven Design** and hexagonal architecture. Full scope, domain model, hard problems and phase plan: **[docs/REQUIREMENTS.md](docs/REQUIREMENTS.md)**. Read it before making design decisions.

Core flow to get right: **hold seats → pay → confirm → notify**.

### Current state
- NestJS 11, MikroORM 6 (PostgreSQL), npm, Jest, ESLint, Prettier, nest-commander, RabbitMQ (amqplib), Redis, Socket.IO.
- `identity-and-access-management` is built.
- `booking-management` is built: seat map, hold, release, cancel + refund policy, hold expiry, payment settlement (`Booking.settlePayment`).
- `catalog-management` is built: Movie, Theatre, Screen (+ seat layout) and Show aggregates with their write handlers (add/update/delete movie, add/update theatre, add/delete screen, set layout, schedule, auto-schedule, cancel show), read side (raw SQL read models), seeder, and the `ShowCatalog` adapter.
- Show lifecycle across modules (ADR 011): `ShowScheduled` carries the seat + price snapshot → booking's `CreateShowSeatsProcessor` records a `BookableShow` and its `show_seat` rows. `ShowCancelled` → `StopShowSalesProcessor` (withdraw free seats, fan out `CancelBookingForShow` per booking) → `CancelBookingForShowProcessor` (`Booking.cancelForShow`: release hold / full refund / refund top-up). Progress: `GET /shows/:show_uuid/cancellation`.
- `payment-management` is built: `Payment` aggregate (owns `Refund`s) behind a `PaymentGateway` port (Stripe test mode), `POST /payments` (idempotent per booking), `GET /payments/:payment_uuid`, `POST /payments/webhooks/stripe` (signature + `processed_gateway_event` dedupe), consumers for `booking_hold_released` (cancel intent), `booking_cancelled` / `booking_refund_increased` / `booking_rejected` (request refund) and `process_refund`, and the `reconcile:payments` CLI. Booking reads nothing from payment; payment reads the booking through the `PayableBookings` port (`shared/infrastructure/payable-booking`). Booking's `SettleBookingPaymentProcessor` turns `PaymentSucceeded` into `Booking.settlePayment` (confirm, or `BookingRejected` -> full refund). The old `POST /bookings/:uuid/pay` stand-in is gone.
- Notification and review modules are not started.
- Strategy: **modular monolith first** (one NestJS app, strict module boundaries), split into services + gateway in Phase 5. Do not split before the plan calls for it.

## Commands

```bash
npm run start:dev                 # API + Socket.IO with watch
npm run build
npm run lint                      # eslint --fix
npm run format                    # prettier
npm test                          # every module's unit tests
npm run test:<module>             # e.g. test:booking-management

npm run up -- --contextName=<module>          # apply pending migrations
npm run undo -- --contextName=<module>        # undo the last one
npm run create -- --contextName=<module> --name=<Name>
npm run seed:run -- --contextName=catalog-management

# CLI (nest-commander; run `npm run build` first)
npm run seed:super-admin
npm run purge:expired-sessions -- --retention-days 30
npm run expire:booking-holds
npm run reconcile:payments                    # ask Stripe about stuck payments/refunds (cron)
npm run dispatch-messages -- --module <module> --schema <module>   # outbox -> RabbitMQ
npm run handle-messages -- --module <module> --schema <module>     # RabbitMQ -> inbox -> processors
```

`<module>` is `identity-and-access-management`, `catalog-management`, `booking-management` or `payment-management`. MikroORM config: `modules/shared/infrastructure/database/config/mikro-orm.config.ts` (one context per module, plus `default` with all entities). CLI commands are registered in `modules/shared/infrastructure/cli-commands/module.map.ts`; message-bus commands in `modules/shared/infrastructure/message-bus/cli-commands/module.map.ts`.

**One table per migration.** Each `Create<Table>` migration creates exactly one table, together with what only that table needs (indexes, constraints). A module's first migration also creates its schema (`create schema if not exists`). Timestamps follow FK order. A later change to a table goes in its own new migration. Never edit or split a migration that has already been applied or committed; add a new one.

## How Claude should help (important)

This is a **learning project**; the developer must be able to explain every line in an interview.

**The developer writes these themselves. Claude reviews, explains, gives hints, but does not write the implementation unless explicitly asked:**
- Domain layer: aggregates, value objects, policies, domain events, state machines (including the catalog domain)
- Seat lock logic and the Redis Lua script
- Saga handlers, outbox relay changes, idempotency store/replay
- Diagrams and ADRs

**Fine for Claude to write (developer reads every line):**
- Validators (DTOs), transformers, responses, exception mappers
- Dockerfiles, docker-compose, CI workflows
- Test scaffolding, object mothers, seed data
- Boilerplate wiring (modules, providers, controllers that only delegate, migrations for an agreed schema)

When asked to review: point to lines and explain which rule is broken; don't silently rewrite. When asked for help on a bug: prefer one hint over the full fix unless the developer asks for the answer.

## Architecture rules

### Bounded contexts (modules under `modules/`)
`identity-and-access-management`, `catalog-management` (movies, theatres, screens + seat layouts, shows), `booking-management` (core), `payment-management`; later `notification`, `review-management`.
A module **must not** import another module's domain, infrastructure or features, or read its tables. `shared/` never imports a module, except the composition points that list modules (`app.module.ts`, the CLI `module.map.ts` files, `http/exceptions/registry.ts`).

**Database:** one PostgreSQL database, **one schema per module**, name from env (`DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA`, `DB_CATALOG_MANAGEMENT_SCHEMA`, `DB_BOOKING_MANAGEMENT_SCHEMA`, `DB_PAYMENT_MANAGEMENT_SCHEMA`). Every `EntitySchema` sets `schema: process.env.DB_<MODULE>_SCHEMA`. No cross-schema joins, foreign keys or queries: reference other contexts by `uuid` only. Cross-context communication goes through events (outbox → RabbitMQ → inbox) or a narrow port (`ShowCatalog` in `shared/infrastructure/show-catalog`, implemented by catalog; `PayableBookings` in `shared/infrastructure/payable-booking`, implemented by booking).

### Layout inside each module
```
modules/<module>/
  src/
    domain/<aggregate>/
      <aggregate>.ts                 class with public snake_case fields, id + uuid, factories, transitions
      enums/  events/  exceptions/exceptions.ts  interfaces/  policies/  socket-events/
    infrastructure/
      database/
        entities/<aggregate>.entity.ts   EntitySchema (schema from env, id hidden, uuid unique)
        types/<enum>.type.ts             enum <-> smallint
        migrations/                      one table per file, extends <Module>Migration
        seeders/
        migration.base.ts
      repositories/                      extends EntityRepository; outbox-message / inbox-message repositories
      http/
        exceptions/mapper.ts, registry.ts   one ErrorMapper per domain exception
        responses/  transformers/  decorators/
      message-bus/
        <module>.message-destination(.module).ts   event type -> exchange + routing key
        rabbitmq/config/  producer/  consumer/
      processors/<name>/{.interface,.module,.processor}.ts + signature.types.service.ts
    features/<use-case>/
      <use-case>.controller.ts       builds command/query, calls handler, returns ResourceManager output
      <use-case>.command.ts | .query.ts
      <use-case>.handler.ts          load -> call domain -> save -> outbox, inside @Transactional()
      <use-case>.validator.ts        class-validator, snake_case fields
      <use-case>.module.ts           declares controller + handler + the repositories it needs
    <module>.module.ts               imports every feature module
  test/unit/<aggregate>/             *.spec.ts + *.mother.ts (faker)
modules/shared/
  domain/          Event, Command, SocketEvent, OutboxMessage, InboxMessage, authentication types, UserRole
  infrastructure/  database config, http (AllExceptionsFilter, guards, @CurrentUser, @Roles, Transformer,
                   ResourceManager), message-bus (outbox relay, inbox handler, RabbitMQ), redis, websocket
                   (SocketIoEventBus), mailer, cli-commands, show-catalog port, authentication
```

### DDD conventions
- **Rich model**: business rules and state transitions live in the aggregate (`booking.confirm(now)`, `booking.cancel(now, reason)`). Never set `status` from outside. Illegal transitions throw domain exceptions.
- Domain fields are public and snake_case; every aggregate has `id` (hidden serial) and `uuid` (the public id). Use methods, not getters, on entity classes (getters break `EntitySchema` typing).
- Aggregates are small and reference each other **by uuid only**. One transaction modifies one aggregate; the rest happens via events.
- Create aggregates through static factories (`Booking.create(...)`) so invalid state can't exist.
- Aggregates record events in `this[MESSAGES]` (read with `getMessages()`) and seat-map pushes in `getSocketEvents()`.
- Events extend `Event`, type `ticket-booking.<snake_name>`, past tense (`SeatsHeld`, `BookingConfirmed`).
- Domain exceptions extend `Error` and set `this.name`; each has an `ErrorMapper` in the module's `http/exceptions/mapper.ts`, registered in `registry.ts`. Responses are RFC 7807 problem documents with a `type_constant`.
- Handlers: `@Transactional()` around load → domain → `repository.save()` → `outboxMessageRepository.storeOutboxMessages(aggregate.getMessages())`; socket events are published **after** the commit. No business rules in handlers.
- Repositories extend `EntityRepository`; `save()` is `persist().flush()`. Optimistic locking with `version: true`; `OptimisticLockError` maps to 409.
- Lists return `{ total, page, limit, rows }`; single items go through `ResourceManager.item(entity, new XTransformer())`.
- CLI commands that use `@Transactional()` need `@CreateRequestContext()` and an injected `MikroORM orm`.
- Pass `now: Date` into domain methods instead of calling `new Date()` inside the domain (testability).
- API is snake_case everywhere: JSON bodies, query params, route params (`:booking_uuid`).

### Ubiquitous language
Use **Show, Screen, Seat, ShowSeat, SeatHold, Booking, Payment, Refund**. Never "Order" or "Item".

### Non-negotiable invariants
- A seat for a show is sold at most once (conditional `UPDATE show_seat … WHERE status = available` with a `version` column; Redis `SET NX EX` + Lua for multi-seat is still to come).
- Seat hold lasts 10 minutes; max 10 seats per booking.
- Booking is confirmed only after payment; a late payment triggers `BookingRejected` → refund.
- Shows on one screen never overlap incl. cleaning gap (domain check + Postgres `EXCLUDE USING gist` on `tstzrange`).
- Total refunds ≤ amount paid; a booking is charged once.
- State changes and their events are written in the same transaction (`outbox_message`).
- Consumers are idempotent (`inbox_message`); create-booking/create-payment honour `Idempotency-Key`.

## Tech stack
PostgreSQL (one DB, schema per module) + MikroORM · Redis (verification codes, Socket.IO adapter; holds/cache/rate limit later) · RabbitMQ (outbox relay, consumers, retries; delayed hold expiry later) · Socket.IO + Redis adapter (live seat map) · Stripe test mode behind a `PaymentGateway` port (Phase 4) · JWT access + rotating httpOnly refresh token, roles `user` < `admin` < `super_admin` (one seeded super admin approves admins, ADR 006) · `@nestjs-modules/mailer` · nest-commander · Jest + faker.

## Coding conventions
- TypeScript strict null checks; avoid `any` in domain code.
- File naming: `booking.ts`, `booking.entity.ts`, `booking-status.type.ts`, `seats-held.event.ts`, `exceptions.ts`, `create-booking.handler.ts`, `create-booking.validator.ts`, `booking.transformer.ts`, `booking.repository.ts`, `20261203090201-create-booking.ts`.
- Domain unit tests run without a database; mock `Collection` from `@mikro-orm/core` (see `modules/booking-management/test/unit`).
- Config only from environment variables (`@nestjs/config`); never commit secrets or `.env`.
- Every network call has a timeout and retry with backoff.
- Small, meaningful commits.

## Docs
- `docs/REQUIREMENTS.md`: scope and acceptance criteria per phase
- `docs/adr/NNN-title.md`: one ADR per significant decision (options, choice, cost)
- `docs/AUTHENTICATION.md`: how identity works; `docs/openapi.yaml`: the HTTP API
