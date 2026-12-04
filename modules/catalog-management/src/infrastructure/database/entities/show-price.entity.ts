import { EntitySchema } from '@mikro-orm/core';
import { ShowPrice } from 'modules/catalog-management/src/domain/show/show-price';
import { SeatCategoryType } from '../types/seat-category.type';

/** show_price references show by uuid, so it is mapped flat and saved by ShowRepository. */
export const ShowPriceEntity = new EntitySchema<ShowPrice>({
  class: ShowPrice,
  tableName: 'show_price',
  schema: process.env.DB_CATALOG_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    show_uuid: { type: 'uuid' },
    seat_category: { type: SeatCategoryType },
    amount_minor: { type: 'integer' },
    currency: { type: 'char', length: 3 },
  },
});
