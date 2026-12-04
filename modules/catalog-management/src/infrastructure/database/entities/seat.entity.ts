import { EntitySchema } from '@mikro-orm/core';
import { Seat } from 'modules/catalog-management/src/domain/screen/seat';
import { SeatCategoryType } from '../types/seat-category.type';

/** seat references screen by uuid, so it is mapped flat and saved by ScreenRepository. */
export const SeatEntity = new EntitySchema<Seat>({
  class: Seat,
  tableName: 'seat',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    screen_uuid: { type: 'uuid' },
    row_label: { type: 'varchar', length: 3 },
    seat_number: { type: 'integer' },
    category: { type: SeatCategoryType },
    grid_row: { type: 'integer' },
    grid_col: { type: 'integer' },
  },
});
