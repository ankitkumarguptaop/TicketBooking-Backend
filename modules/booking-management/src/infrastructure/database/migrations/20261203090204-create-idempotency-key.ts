import { BookingManagementMigration } from '../migration.base';

export class CreateIdempotencyKey20261203090204 extends BookingManagementMigration {
  async up(): Promise<void> {
    // Storage for the Idempotency-Key of POST /bookings. The store/replay
    // logic is still to be written (CLAUDE.md: idempotency is the developer's).
    this.addSql(`
      create table "${this.schema}"."idempotency_key" (
        "id" serial primary key,
        "user_uuid" uuid not null,
        "key" varchar(255) not null,
        "request_hash" char(64) not null,
        "response_status" integer,
        "response_body" jsonb,
        "created_at" timestamptz not null default now(),
        "completed_at" timestamptz,
        "expires_at" timestamptz not null,

        -- Keys are scoped per user.
        constraint "idempotency_key_user_uuid_key_unique" unique ("user_uuid", "key"),

        constraint "idempotency_key_request_hash_check"
          check ("request_hash" ~ '^[0-9a-f]{64}$'),

        -- In flight (no response yet) or completed (response stored).
        constraint "idempotency_key_completed_check"
          check (("completed_at" is null) = ("response_status" is null))
      );
    `);

    this.addSql(`
      create index "idempotency_key_expires_at_index"
      on "${this.schema}"."idempotency_key" ("expires_at");
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."idempotency_key";`);
  }
}
