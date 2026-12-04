import { EntitySchema } from '@mikro-orm/core';
import { Theatre } from 'modules/catalog-management/src/domain/theatre/theatre';

export const TheatreEntity = new EntitySchema<Theatre>({
  class: Theatre,
  tableName: 'theatre',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    name: { type: 'varchar', length: 120 },
    city: { type: 'varchar', length: 80 },
    address: { type: 'varchar', length: 300 },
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
