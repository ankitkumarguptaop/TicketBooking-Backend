import { BookingManagementMigration } from '../migration.base';

/**
 * show_seat gets status 4 = withdrawn: the show was cancelled, the seat is
 * never sold again. A withdrawn seat belongs to nobody, so the
 * booking_uuid rule changes from "set unless available" to "set exactly
 * when held or booked".
 */
export class AllowWithdrawnShowSeat20261204090208 extends BookingManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      alter table "${this.schema}"."show_seat"
        drop constraint "show_seat_status_check",
        add constraint "show_seat_status_check" check ("status" in (1, 2, 3, 4)),
        drop constraint "show_seat_booking_uuid_check",
        add constraint "show_seat_booking_uuid_check"
          check (("status" in (2, 3)) = ("booking_uuid" is not null));
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      update "${this.schema}"."show_seat" set "status" = 1 where "status" = 4;
    `);
    this.addSql(`
      alter table "${this.schema}"."show_seat"
        drop constraint "show_seat_status_check",
        add constraint "show_seat_status_check" check ("status" in (1, 2, 3)),
        drop constraint "show_seat_booking_uuid_check",
        add constraint "show_seat_booking_uuid_check"
          check (("status" = 1) = ("booking_uuid" is null));
    `);
  }
}
