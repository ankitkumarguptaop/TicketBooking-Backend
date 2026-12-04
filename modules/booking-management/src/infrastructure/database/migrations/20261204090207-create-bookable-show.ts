import { BookingManagementMigration } from '../migration.base';

export class CreateBookableShow20261204090207 extends BookingManagementMigration {
  async up(): Promise<void> {
    // booking-management's copy of a catalog show, built from ShowScheduled /
    // ShowCancelled. uuid is the catalog show's uuid (no FK: other schema).
    // status: 1 on_sale, 2 cancelled (BookableShowStatusType)
    this.addSql(`
      create table "${this.schema}"."bookable_show" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "screen_uuid" uuid not null,
        "starts_at" timestamptz not null,
        "ends_at" timestamptz not null,
        "status" smallint not null default 1,
        "cancelled_at" timestamptz,
        "cancel_reason" varchar(300),
        "affected_booking_count" integer not null default 0,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "bookable_show_status_check" check ("status" in (1, 2)),

        constraint "bookable_show_times_check" check ("ends_at" > "starts_at"),

        constraint "bookable_show_cancelled_check"
          check (("status" = 2) = ("cancelled_at" is not null)),

        constraint "bookable_show_affected_booking_count_check"
          check ("affected_booking_count" >= 0),

        constraint "bookable_show_version_check" check ("version" >= 1)
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."bookable_show";`);
  }
}
