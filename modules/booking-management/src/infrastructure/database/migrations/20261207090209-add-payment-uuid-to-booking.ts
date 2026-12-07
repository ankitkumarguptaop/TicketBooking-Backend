import { BookingManagementMigration } from '../migration.base';

export class AddPaymentUuidToBooking20261207090209 extends BookingManagementMigration {
  async up(): Promise<void> {
    // The payment that confirmed the booking: a redelivered PaymentSucceeded
    // for the same payment is a no-op, a second payment is rejected (refunded).
    // Bookings confirmed by the old pay stand-in keep null.
    this.addSql(`
      alter table "${this.schema}"."booking"
      add column "payment_uuid" uuid;
    `);

    this.addSql(`
      create unique index "booking_payment_uuid_unique"
      on "${this.schema}"."booking" ("payment_uuid")
      where "payment_uuid" is not null;
    `);
  }

  async down(): Promise<void> {
    this.addSql(
      `drop index if exists "${this.schema}"."booking_payment_uuid_unique";`,
    );
    this.addSql(
      `alter table "${this.schema}"."booking" drop column "payment_uuid";`,
    );
  }
}
