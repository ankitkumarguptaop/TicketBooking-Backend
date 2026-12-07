import { PaymentManagementMigration } from '../migration.base';

export class CreateProcessedGatewayEvent20261207090203 extends PaymentManagementMigration {
  async up(): Promise<void> {
    // Webhook inbox: Stripe delivers at least once and may resend an event for
    // days. The row is written in the same transaction as the change the event
    // caused, so an event is applied exactly once.
    this.addSql(`
      create table "${this.schema}"."processed_gateway_event" (
        "id" serial primary key,
        "gateway" varchar(20) not null,
        "event_id" varchar(255) not null,
        "event_type" varchar(100) not null,
        "processed_at" timestamptz not null default now(),

        constraint "processed_gateway_event_unique" unique ("gateway", "event_id")
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(
      `drop table if exists "${this.schema}"."processed_gateway_event";`,
    );
  }
}
