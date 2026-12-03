import { EntitySchema } from '@mikro-orm/core';
import { ShowSeat } from 'modules/booking-management/src/domain/show-seat/show-seat';
import { ShowSeatStatusType } from '../types/show-seat-status.type';

export const ShowSeatEntity = new EntitySchema<ShowSeat>({
  class: ShowSeat,
  tableName: 'show_seat',
  schema: process.env.DB_BOOKING_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    show_uuid: { type: 'uuid' },
    seat_uuid: { type: 'uuid' },
    row_label: { type: 'varchar', length: 3 },
    seat_number: { type: 'integer' },
    category: { type: 'varchar', length: 20 },
    grid_row: { type: 'integer' },
    grid_col: { type: 'integer' },
    price_amount_minor: { type: 'integer' },
    currency: { type: 'char', length: 3 },
    status: { type: ShowSeatStatusType },
    booking_uuid: { type: 'uuid', nullable: true },
    /** Bumped by every conditional UPDATE in ShowSeatRepository. */
    version: { type: 'integer' },
    created_at: {
      type: 'datetime',
      onCreate: () => new Date(),
    },
    updated_at: {
      type: 'datetime',
      onCreate: () => new Date(),
      onUpdate: () => new Date(),
    },
  },
});
