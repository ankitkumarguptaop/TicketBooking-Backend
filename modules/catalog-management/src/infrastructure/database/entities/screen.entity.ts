import { EntitySchema } from '@mikro-orm/core';
import { Screen } from 'modules/catalog-management/src/domain/screen/screen';

export const ScreenEntity = new EntitySchema<Screen>({
  class: Screen,
  tableName: 'screen',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    theatre_uuid: { type: 'uuid' },
    name: { type: 'varchar', length: 50 },
    /** Rows of seat, loaded and saved by ScreenRepository. */
    seats: { type: 'json', persist: false, hidden: true },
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
