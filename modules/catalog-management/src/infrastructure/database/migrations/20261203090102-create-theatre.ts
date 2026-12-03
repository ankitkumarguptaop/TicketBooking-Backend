import { CatalogManagementMigration } from '../migration.base';

export class CreateTheatre20261203090102 extends CatalogManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      create table "${this.schema}"."theatre" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "name" varchar(120) not null,
        "city" varchar(80) not null,
        "address" varchar(300) not null,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now()
      );
    `);

    this.addSql(`
      create index "theatre_city_index"
      on "${this.schema}"."theatre" (lower("city"));
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."theatre";`);
  }
}
