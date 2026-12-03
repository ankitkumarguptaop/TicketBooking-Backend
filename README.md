# Ticket Booking Service

Backend for a movie ticket booking platform: a NestJS + MikroORM modular monolith
built with Domain-Driven Design. The core flow is **hold seats → pay → confirm → notify**.

Modules (one PostgreSQL schema each):
  - Identity and access management (accounts, sessions, verification, admins by approval)
  - Catalog management (movies, theatres, screens + seat layouts, shows)
  - Booking management (seat map, seat holds, bookings, cancellation + refund policy)

Scope and phase plan: [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) ·
decisions: [docs/adr](docs/adr/README.md) ·
auth deep dive: [docs/AUTHENTICATION.md](docs/AUTHENTICATION.md) ·
API: [docs/openapi.yaml](docs/openapi.yaml)

## Contents
- [Getting Started](#getting-started)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Running the Service](#running-the-service)
- [RabbitMQ Configuration](#rabbitmq-configuration)
- [Mail Configuration](#mail-configuration)
- [Running the Test Cases](#running-the-test-cases)
- [Project Structure](#project-structure)

## Getting Started

These instructions will help you set up and run the service on your local machine.

## Installation

1. Create a `.env` file in the root of the project from the example and update it:

   ```sh
   cp .env.example .env
   ```

2. Start Postgres, Redis, RabbitMQ and Mailpit (and the backend container) with Docker Compose:

   ```sh
   docker compose up -d
   ```

   To run the API on the host instead, start only the infrastructure:
   `docker compose up -d database redis rabbitmq mailpit`.

3. Install dependencies and build (inside the backend container: `docker compose exec backend sh`):

   ```sh
   npm ci
   npm run build
   ```

### Database Setup

1. Run migrations for each module:

   ```bash
   npm run up -- --contextName=<module>
   ```

2. Roll back the last migration (if needed):

   ```bash
   npm run undo -- --contextName=<module>
   ```

3. Seed the database (catalog demo data: movies, theatres, screens, shows):

   ```bash
   npm run seed:run -- --contextName=catalog-management
   ```

4. Create the single super admin (reads `SUPER_ADMIN_*` from `.env`; idempotent; needs `npm run build` first):

   ```bash
   npm run seed:super-admin
   ```

#### Note
Replace `<module>` with `identity-and-access-management`, `catalog-management` or `booking-management`.
Each module's first migration creates its schema (`DB_<MODULE>_SCHEMA`).

  **For example**, to run every migration:
  ```bash
  npm run up -- --contextName=identity-and-access-management
  npm run up -- --contextName=catalog-management
  npm run up -- --contextName=booking-management
  ```

To create a new migration in a module: `npm run create -- --contextName=<module> --name=<Name>`.
One table per migration; never edit a migration that has been applied or committed.

### Running the Service

1. Start the HTTP API (and the Socket.IO seat map) in development mode:
   ```bash
   npm run start:dev
   ```

2. Dispatch messages from a module's outbox to RabbitMQ:
   ```bash
   npm run dispatch-messages -- --module <module> --schema <module> --limit 100
   ```
   Modules that produce messages: `identity-and-access-management`, `booking-management`.

3. Handle messages from a module's queue (stored in its inbox, then processed):
   ```bash
   npm run handle-messages -- \
   --module identity-and-access-management \
   --schema identity-and-access-management \
   --limit 100
   ```
   Queue, exchange, binding key and retry options default to the module's
   `RABBITMQ_<MODULE>_*` values from `.env`; any of them can be overridden with
   `--primary-queue`, `--primary-queue-binding-key`, `--retry-queue`,
   `--immediate-retries-number`, `--delayed-retries-number`, `--error-queue-routing-key`, …

   Modules that consume messages: `identity-and-access-management` (grants the
   admin role on approval, ends sessions on role change, pushes session revocations).

4. Scheduled jobs (run from cron; both are idempotent):
   ```bash
   npm run expire:booking-holds                          # free seats of holds past 10 minutes
   npm run purge:expired-sessions -- --retention-days 30 # delete dead sessions
   ```
   The API also sweeps expired holds every `BOOKING_HOLD_SWEEP_SECONDS` (default 60; `0` disables it).

### RabbitMQ Configuration

| Variable | Meaning |
|---|---|
| `RABBITMQ_DSN`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD` | Connection |
| `RABBITMQ_TOPIC_EXCHANGE`, `RABBITMQ_DIRECT_EXCHANGE` (+ `_TYPE`) | Exchanges for events and retries |
| `RABBITMQ_<MODULE>_EVENTS_QUEUE` / `_BINDING_KEY` | The module's queue; bound to `ticket-booking.#` |
| `RABBITMQ_<MODULE>_EVENTS_RETRY_QUEUE` / `_BINDING_KEY` | Delayed-retry queue |
| `RABBITMQ_IMMEDIATE_RETRIES`, `RABBITMQ_DELAYED_RETRIES`, `RABBITMQ_RETRY_QUEUE_MESSAGE_TTL` | Retry policy, then the error queue (`RABBITMQ_ERROR_QUEUE_ROUTING_KEY`) |
| `RABBITMQ_DISPATCH_MESSAGE_LIMIT`, `RABBITMQ_CONSUME_MESSAGE_LIMIT` | Batch sizes |

Event types are `ticket-booking.<event_name>` (prefix from `APP_NAME`). Each module maps
its event types to an exchange and routing key in
`src/infrastructure/message-bus/<module>.message-destination.ts`. Management UI: http://localhost:15672.

### Mail Configuration

`MAIL_AUTH` selects the transport: `no_auth` (Mailpit in dev, inbox at http://localhost:8025),
`login` (`MAIL_USERNAME` / `MAIL_PASSWORD`) or `oauth2_two_legged`
(`MAIL_CLIENT_ID` / `MAIL_PRIVATE_KEY`, or a service-account file in `MAIL_CREDENTIALS_PATH`).
`MAIL_SENDER_EMAIL` is the From address.

### Running the Test Cases

```bash
npm test                                  # every module
npm run test:booking-management           # one module
npm run test:coverage
```

Unit tests live in `modules/<module>/test/unit` with object mothers (`*.mother.ts`, faker).

### Project Structure

```
modules/
  <module>/src/domain/            aggregates, enums, events, exceptions, policies
  <module>/src/infrastructure/    database (entities, types, migrations, seeders), repositories,
                                  http (exception mappers, transformers), message-bus, processors
  <module>/src/features/<use-case>/  controller, command/query, handler, validator, module
  <module>/test/unit/
  shared/                         outbox/inbox, RabbitMQ, HTTP plumbing, auth, Redis, websocket, CLI
  app.module.ts, main.ts
```

Details and rules: [CLAUDE.md](CLAUDE.md) and [docs/REQUIREMENTS.md §7](docs/REQUIREMENTS.md#7-low-level-design-rules).
