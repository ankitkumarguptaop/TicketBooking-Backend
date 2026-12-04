import { EntitySchema } from '@mikro-orm/core';
import { Show } from 'modules/catalog-management/src/domain/show/show';
import { ShowStatusType } from '../types/show-status.type';

export const ShowEntity = new EntitySchema<Show>({
  class: Show,
  tableName: 'show',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    movie_uuid: { type: 'uuid' },
    screen_uuid: { type: 'uuid' },
    starts_at: { type: 'datetime' },
    ends_at: { type: 'datetime' },
    blocked_until: { type: 'datetime' },
    status: { type: ShowStatusType },
    cancelled_at: { type: 'datetime', nullable: true },
    cancel_reason: { type: 'varchar', length: 300, nullable: true },
    /** Rows of show_price, loaded and saved by ShowRepository. */
    prices: { type: 'json', persist: false, hidden: true },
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
