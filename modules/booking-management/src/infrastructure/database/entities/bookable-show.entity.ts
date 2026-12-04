import { EntitySchema } from '@mikro-orm/core';
import { BookableShow } from 'modules/booking-management/src/domain/bookable-show/bookable-show';
import { BookableShowStatusType } from '../types/bookable-show-status.type';

export const BookableShowEntity = new EntitySchema<BookableShow>({
  class: BookableShow,
  tableName: 'bookable_show',
  schema: process.env.DB_BOOKING_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    screen_uuid: { type: 'uuid' },
    starts_at: { type: 'datetime' },
    ends_at: { type: 'datetime' },
    status: { type: BookableShowStatusType },
    cancelled_at: { type: 'datetime', nullable: true },
    cancel_reason: { type: 'varchar', length: 300, nullable: true },
    affected_booking_count: { type: 'integer' },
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
