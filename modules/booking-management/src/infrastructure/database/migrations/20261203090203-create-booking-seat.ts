import { BookingManagementMigration } from '../migration.base';

export class CreateBookingSeat20261203090203 extends BookingManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      create table "${this.schema}"."booking_seat" (
        "id" serial primary key,
        "booking_id" integer not null,
        "show_seat_uuid" uuid not null,
        "seat_uuid" uuid not null,
        "row_label" varchar(3) not null,
        "seat_number" integer not null,
        "category" varchar(20) not null,
        "price_amount_minor" integer not null,

        constraint "booking_seat_booking_id_show_seat_uuid_unique"
          unique ("booking_id", "show_seat_uuid"),

        constraint "booking_seat_price_amount_minor_check" check ("price_amount_minor" >= 0),

        constraint "booking_seat_booking_id_foreign"
          foreign key ("booking_id")
          references "${this.schema}"."booking" ("id")
          on update cascade
          on delete cascade,

        constraint "booking_seat_show_seat_uuid_foreign"
          foreign key ("show_seat_uuid")
          references "${this.schema}"."show_seat" ("uuid")
          on update cascade
          on delete restrict
      );
    `);

    this.addSql(`
      create index "booking_seat_show_seat_uuid_index"
      on "${this.schema}"."booking_seat" ("show_seat_uuid");
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."booking_seat";`);
  }
}
