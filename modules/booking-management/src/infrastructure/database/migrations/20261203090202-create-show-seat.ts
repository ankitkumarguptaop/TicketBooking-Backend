import { BookingManagementMigration } from '../migration.base';

export class CreateShowSeat20261203090202 extends BookingManagementMigration {
  async up(): Promise<void> {
    // status: 1 available, 2 held, 3 booked (ShowSeatStatusType)
    this.addSql(`
      create table "${this.schema}"."show_seat" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "show_uuid" uuid not null,
        "seat_uuid" uuid not null,
        "row_label" varchar(3) not null,
        "seat_number" integer not null,
        "category" varchar(20) not null,
        "grid_row" integer not null,
        "grid_col" integer not null,
        "price_amount_minor" integer not null,
        "currency" char(3) not null default 'INR',
        "status" smallint not null default 1,
        "booking_uuid" uuid,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        -- One row per (show, seat): copying a show's seats twice is a no-op.
        constraint "show_seat_show_uuid_seat_uuid_unique"
          unique ("show_uuid", "seat_uuid"),

        constraint "show_seat_status_check" check ("status" in (1, 2, 3)),

        -- Free exactly when nobody holds or owns it.
        constraint "show_seat_booking_uuid_check"
          check (("status" = 1) = ("booking_uuid" is null)),

        constraint "show_seat_price_amount_minor_check" check ("price_amount_minor" >= 0),

        constraint "show_seat_currency_check" check ("currency" ~ '^[A-Z]{3}$'),

        constraint "show_seat_version_check" check ("version" >= 1),

        constraint "show_seat_booking_uuid_foreign"
          foreign key ("booking_uuid")
          references "${this.schema}"."booking" ("uuid")
          on update cascade
          on delete restrict
      );
    `);

    this.addSql(`
      create index "show_seat_booking_uuid_index"
      on "${this.schema}"."show_seat" ("booking_uuid")
      where "booking_uuid" is not null;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."show_seat";`);
  }
}
