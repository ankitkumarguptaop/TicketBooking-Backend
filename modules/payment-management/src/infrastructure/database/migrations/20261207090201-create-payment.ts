import { PaymentManagementMigration } from '../migration.base';

export class CreatePayment20261207090201 extends PaymentManagementMigration {
  async up(): Promise<void> {
    this.addSql(`create schema if not exists "${this.schema}";`);

    // status: 1 created, 2 succeeded, 3 cancelled, 4 partially_refunded, 5 refunded (PaymentStatusType)
    this.addSql(`
      create table "${this.schema}"."payment" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "booking_uuid" uuid not null,
        "user_uuid" uuid not null,
        "amount_minor" integer not null,
        "currency" char(3) not null,
        "status" smallint not null,
        "gateway" varchar(20) not null,
        "gateway_payment_id" varchar(255),
        "last_failure_reason" varchar(500),
        "refunded_amount_minor" integer not null default 0,
        "paid_at" timestamptz,
        "cancelled_at" timestamptz,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "payment_status_check" check ("status" in (1, 2, 3, 4, 5)),

        constraint "payment_amount_minor_check" check ("amount_minor" > 0),

        constraint "payment_currency_check" check ("currency" ~ '^[A-Z]{3}$'),

        -- Total refunds <= amount paid (Payment checks it first).
        constraint "payment_refunded_amount_minor_check" check (
          "refunded_amount_minor" >= 0 and "refunded_amount_minor" <= "amount_minor"
        ),

        -- succeeded and the refunded states were paid.
        constraint "payment_paid_check"
          check (("status" in (2, 4, 5)) = ("paid_at" is not null)),

        -- One gateway object belongs to one payment.
        constraint "payment_gateway_payment_id_unique" unique ("gateway", "gateway_payment_id")
      );
    `);

    // A booking is charged once: at most one payment that isn't cancelled.
    this.addSql(`
      create unique index "payment_booking_uuid_active_unique"
      on "${this.schema}"."payment" ("booking_uuid")
      where "status" <> 3;
    `);

    // The reconciliation job reads only payments still waiting for money.
    this.addSql(`
      create index "payment_created_created_at_index"
      on "${this.schema}"."payment" ("created_at")
      where "status" = 1;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."payment";`);
  }
}
