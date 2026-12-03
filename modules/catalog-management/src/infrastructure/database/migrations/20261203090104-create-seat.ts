import { CatalogManagementMigration } from '../migration.base';

export class CreateSeat20261203090104 extends CatalogManagementMigration {
  async up(): Promise<void> {
    // category: 1 regular, 2 premium, 3 recliner (SeatCategoryType)
    this.addSql(`
      create table "${this.schema}"."seat" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "screen_uuid" uuid not null,
        "row_label" varchar(3) not null,
        "seat_number" integer not null,
        "category" smallint not null,
        "grid_row" integer not null,
        "grid_col" integer not null,

        constraint "seat_screen_label_unique"
          unique ("screen_uuid", "row_label", "seat_number"),

        constraint "seat_screen_position_unique"
          unique ("screen_uuid", "grid_row", "grid_col"),

        constraint "seat_number_check" check ("seat_number" >= 1),

        constraint "seat_grid_check" check ("grid_row" >= 0 and "grid_col" >= 0),

        constraint "seat_category_check" check ("category" in (1, 2, 3)),

        constraint "seat_screen_uuid_foreign"
          foreign key ("screen_uuid")
          references "${this.schema}"."screen" ("uuid")
          on update cascade
          on delete cascade
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."seat";`);
  }
}
