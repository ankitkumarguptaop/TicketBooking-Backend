# 009. Outbox and inbox tables per context, relayed over RabbitMQ

- **Status:** Accepted (supersedes 005)
- **Date:** 2026-12-03
- **Context:** all

## Context
ADR 005 published outbox rows to an in-process event bus. A consumer that threw
was not redelivered, and the bus cannot cross process boundaries, which Phase 5
needs. Consumers also had no durable record of what they had already handled.

## Options
1. **Keep the in-process bus.** Simple; no redelivery, no split.
2. **Outbox → RabbitMQ, consumers dedupe in a `processed_events` table.**
3. **Outbox → RabbitMQ → inbox table → processors**, one outbox and one inbox
   per schema, relay and consumer as separate CLI processes.

## Decision
Option 3.
- Handlers call `storeOutboxMessages(aggregate.getMessages())` inside the same
  `@Transactional()` as the change.
- `npm run dispatch-messages -- --module <m> --schema <m>` publishes unsent rows
  to the topic exchange; each event type's exchange and routing key come from
  the module's `MessageDestinationRegistry` entries.
- `npm run handle-messages -- --module <m> …` consumes the module's queue
  (bound to `<APP_NAME>.#`), stores each message in `inbox_message` (unique id
  ⇒ duplicates dropped) and runs the processor mapped to its type in
  `signature.types.service.ts`.
- Failures: immediate retries, then delayed retries through a TTL retry queue,
  then the error queue.

## Consequences
- At-least-once delivery end to end; the inbox makes consumers idempotent.
- The same code works unchanged when contexts become separate services.
- **Cost:** two more processes to run (relay and consumer per module) and
  RabbitMQ in every environment.
- **Cost:** events cross the bus as JSON; consumers must tolerate older shapes.
