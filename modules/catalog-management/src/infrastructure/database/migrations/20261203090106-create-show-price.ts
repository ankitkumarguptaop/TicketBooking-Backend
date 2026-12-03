import { CatalogManagementMigration } from '../migration.base';

export class CreateShowPrice20261203090106 extends CatalogManagementMigration {
  async up(): Promise<void> {
    // seat_category: SeatCategoryType, as in seat.category
    this.addSql(`
      create table "${this.schema}"."show_price" (
        "id" serial primary key,
        "show_uuid" uuid not null,
        "seat_category" smallint not null,
        "amount_minor" integer not null,
        "currency" char(3) not null default 'INR',

        constraint "show_price_show_uuid_seat_category_unique"
          unique ("show_uuid", "seat_category"),

        constraint "show_price_seat_category_check"
          check ("seat_category" in (1, 2, 3)),

        constraint "show_price_amount_minor_check" check ("amount_minor" >= 0),

        constraint "show_price_currency_check" check ("currency" ~ '^[A-Z]{3}$'),

        constraint "show_price_show_uuid_foreign"
          foreign key ("show_uuid")
          references "${this.schema}"."show" ("uuid")
          on update cascade
          on delete cascade
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."show_price";`);
  }
}
