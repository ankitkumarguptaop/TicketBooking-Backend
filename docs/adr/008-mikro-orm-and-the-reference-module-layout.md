# 008. MikroORM and one shared module layout for every context

- **Status:** Accepted (amends 001)
- **Date:** 2026-12-03
- **Context:** all

## Context
The first version used TypeORM with raw SQL repositories, mappers between ORM
entities and aggregates, camelCase APIs and a different folder shape per
context. Each context reinvented the same plumbing (mappers, outbox writer,
error filter entries), and the code no longer matched the layout used by the
team's other NestJS services, which makes it harder to review and to move
people between projects.

## Options
1. **Keep TypeORM + mappers.** Pure domain classes, but two classes and a
   mapper per aggregate, and every repository hand-writes its SQL.
2. **MikroORM with `EntitySchema`, the domain class is the entity.** One class
   per aggregate; Unit of Work, `version` columns and `@Transactional()` come
   with the ORM. The domain imports `Collection` from `@mikro-orm/core`.
3. **Prisma.** Generated client, but no Unit of Work or rich entities.

## Decision
Option 2, with the same layout in every context (`modules/<module>/src/{domain,
infrastructure,features}`, `test/unit`):
- Schema names come from env vars (`DB_<MODULE>_SCHEMA`); module names are long
  (`identity-and-access-management`, `catalog-management`, `booking-management`).
- Every table: hidden `id serial` + public `uuid`; FKs inside a schema use `id`.
- Enums are stored as `smallint` through custom MikroORM `Type`s.
- One migration per table; the first migration of a context creates its schema.
- API, events and domain fields are snake_case.
- Domain exceptions map to RFC 7807 problem documents through one
  `ErrorMapper` each; responses go through `Transformer`s and `ResourceManager`.

## Consequences
- An aggregate is one class; optimistic locking is `version: true`.
- **Cost:** the domain is no longer framework-free: `Collection` comes from
  MikroORM, so domain tests mock `@mikro-orm/core`'s `Collection`.
- **Cost:** breaking change for clients (snake_case, new routes) and a database
  reset (fresh migrations, new schema names).
- Read sides without an aggregate yet (catalog) use raw SQL through
  `em.getConnection().execute()`.
