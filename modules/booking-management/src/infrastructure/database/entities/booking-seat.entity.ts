import { EntitySchema } from '@mikro-orm/core';
import { BookingSeat } from 'modules/booking-management/src/domain/booking-seat/booking-seat';

export const BookingSeatEntity = new EntitySchema<BookingSeat>({
  class: BookingSeat,
  tableName: 'booking_seat',
  schema: process.env.DB_BOOKING_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    booking: {
      kind: 'm:1',
      entity: 'Booking',
      fieldName: 'booking_id',
      hidden: true,
    },
    show_seat_uuid: { type: 'uuid' },
    seat_uuid: { type: 'uuid' },
    row_label: { type: 'varchar', length: 3 },
    seat_number: { type: 'integer' },
    category: { type: 'varchar', length: 20 },
    price_amount_minor: { type: 'integer' },
  },
});
