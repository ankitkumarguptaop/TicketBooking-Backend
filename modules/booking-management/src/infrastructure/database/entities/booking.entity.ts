import { EntitySchema } from '@mikro-orm/core';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatusType } from '../types/booking-status.type';

export const BookingEntity = new EntitySchema<Booking>({
  class: Booking,
  tableName: 'booking',
  schema: process.env.DB_BOOKING_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    user_uuid: { type: 'uuid' },
    show_uuid: { type: 'uuid' },
    show_starts_at: { type: 'datetime' },
    movie_uuid: { type: 'uuid' },
    movie_title: { type: 'varchar', length: 200 },
    movie_poster_url: { type: 'varchar', length: 2048, nullable: true },
    movie_language: { type: 'varchar', length: 10, nullable: true },
    movie_certificate: { type: 'varchar', length: 10, nullable: true },
    theatre_name: { type: 'varchar', length: 200 },
    screen_name: { type: 'varchar', length: 100 },
    status: { type: BookingStatusType },
    payment_uuid: { type: 'uuid', nullable: true },
    seats: {
      kind: '1:m',
      entity: 'BookingSeat',
      mappedBy: 'booking',
      orphanRemoval: true,
    },
    seat_count: { type: 'integer' },
    convenience_fee_minor: { type: 'integer' },
    total_amount_minor: { type: 'integer' },
    currency: { type: 'char', length: 3 },
    hold_expires_at: { type: 'datetime' },
    confirmed_at: { type: 'datetime', nullable: true },
    cancelled_at: { type: 'datetime', nullable: true },
    cancel_reason: { type: 'varchar', length: 300, nullable: true },
    refund_amount_minor: { type: 'integer', nullable: true },
    version: { type: 'integer', version: true },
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
