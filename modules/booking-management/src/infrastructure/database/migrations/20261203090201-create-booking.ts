import { BookingManagementMigration } from '../migration.base';

export class CreateBooking20261203090201 extends BookingManagementMigration {
  async up(): Promise<void> {
    this.addSql(`create schema if not exists "${this.schema}";`);

    // status: 1 pending, 2 confirmed, 3 expired, 4 failed, 5 cancelled (BookingStatusType)
    this.addSql(`
      create table "${this.schema}"."booking" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "user_uuid" uuid not null,
        "show_uuid" uuid not null,
        "show_starts_at" timestamptz not null,
        "movie_uuid" uuid not null,
        "movie_title" varchar(200) not null,
        "movie_poster_url" varchar(2048),
        "movie_language" varchar(10),
        "movie_certificate" varchar(10),
        "theatre_name" varchar(200) not null,
        "screen_name" varchar(100) not null,
        "status" smallint not null,
        "seat_count" integer not null,
        "convenience_fee_minor" integer not null default 0,
        "total_amount_minor" integer not null,
        "currency" char(3) not null default 'INR',
        "hold_expires_at" timestamptz not null,
        "confirmed_at" timestamptz,
        "cancelled_at" timestamptz,
        "cancel_reason" varchar(300),
        "refund_amount_minor" integer,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "booking_status_check" check ("status" in (1, 2, 3, 4, 5)),

        -- At most 10 seats per booking (Booking checks it first).
        constraint "booking_seat_count_check" check ("seat_count" between 1 and 10),

        constraint "booking_total_amount_minor_check" check ("total_amount_minor" >= 0),

        constraint "booking_convenience_fee_minor_check" check (
          "convenience_fee_minor" >= 0 and "convenience_fee_minor" <= "total_amount_minor"
        ),

        constraint "booking_currency_check" check ("currency" ~ '^[A-Z]{3}$'),

        -- Total refunds <= amount paid.
        constraint "booking_refund_amount_minor_check" check (
          "refund_amount_minor" is null or
          ("refund_amount_minor" >= 0 and "refund_amount_minor" <= "total_amount_minor")
        ),

        -- confirmed and cancelled (which comes only from confirmed) were paid.
        constraint "booking_confirmed_check"
          check (("status" in (2, 5)) = ("confirmed_at" is not null)),

        constraint "booking_cancelled_check"
          check (("status" = 5) = ("cancelled_at" is not null))
      );
    `);

    this.addSql(`
      create index "booking_user_uuid_created_at_index"
      on "${this.schema}"."booking" ("user_uuid", "created_at");
    `);

    this.addSql(`
      create index "booking_show_uuid_index"
      on "${this.schema}"."booking" ("show_uuid");
    `);

    // The hold-expiry sweep reads only pending bookings.
    this.addSql(`
      create index "booking_pending_hold_expires_at_index"
      on "${this.schema}"."booking" ("hold_expires_at")
      where "status" = 1;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."booking";`);
  }
}
