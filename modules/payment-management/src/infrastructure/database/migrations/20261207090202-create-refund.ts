import { PaymentManagementMigration } from '../migration.base';

export class CreateRefund20261207090202 extends PaymentManagementMigration {
  async up(): Promise<void> {
    // status: 1 pending, 2 succeeded, 3 failed (RefundStatusType)
    // reason: 1 booking_cancelled, 2 show_cancelled, 3 refund_increased, 4 late_payment (RefundReasonType)
    this.addSql(`
      create table "${this.schema}"."refund" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "payment_id" integer not null
          references "${this.schema}"."payment" ("id") on delete restrict,
        "amount_minor" integer not null,
        "reason" smallint not null,
        "status" smallint not null,
        "source_message_id" uuid not null,
        "gateway_refund_id" varchar(255),
        "failure_reason" varchar(500),
        "processed_at" timestamptz,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "refund_amount_minor_check" check ("amount_minor" > 0),

        constraint "refund_status_check" check ("status" in (1, 2, 3)),

        constraint "refund_reason_check" check ("reason" in (1, 2, 3, 4)),

        -- The same event delivered twice can never create a second refund.
        constraint "refund_source_message_id_unique" unique ("source_message_id"),

        constraint "refund_gateway_refund_id_unique" unique ("gateway_refund_id"),

        constraint "refund_processed_check"
          check (("status" in (2, 3)) = ("processed_at" is not null))
      );
    `);

    this.addSql(`
      create index "refund_payment_id_index"
      on "${this.schema}"."refund" ("payment_id");
    `);

    // The reconciliation job retries refunds with no answer yet.
    this.addSql(`
      create index "refund_pending_created_at_index"
      on "${this.schema}"."refund" ("created_at")
      where "status" = 1;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."refund";`);
  }
}
