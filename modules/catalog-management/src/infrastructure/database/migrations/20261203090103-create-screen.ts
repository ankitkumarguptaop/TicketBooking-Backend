import { CatalogManagementMigration } from '../migration.base';

export class CreateScreen20261203090103 extends CatalogManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      create table "${this.schema}"."screen" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "theatre_uuid" uuid not null,
        "name" varchar(50) not null,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "screen_theatre_uuid_name_unique"
          unique ("theatre_uuid", "name"),

        constraint "screen_theatre_uuid_foreign"
          foreign key ("theatre_uuid")
          references "${this.schema}"."theatre" ("uuid")
          on update cascade
          on delete restrict
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."screen";`);
  }
}
