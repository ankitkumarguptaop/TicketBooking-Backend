import { CatalogManagementMigration } from '../migration.base';

export class CreateShow20261203090105 extends CatalogManagementMigration {
  async up(): Promise<void> {
    this.addSql(`create extension if not exists btree_gist;`);

    // status: 1 scheduled, 2 cancelled (ShowStatusType)
    this.addSql(`
      create table "${this.schema}"."show" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "movie_uuid" uuid not null,
        "screen_uuid" uuid not null,
        "starts_at" timestamptz not null,
        "ends_at" timestamptz not null,
        "blocked_until" timestamptz not null,
        "status" smallint not null default 1,
        "cancelled_at" timestamptz,
        "cancel_reason" varchar(300),
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "show_status_check" check ("status" in (1, 2)),

        constraint "show_times_check"
          check ("ends_at" > "starts_at" and "blocked_until" >= "ends_at"),

        constraint "show_cancelled_check"
          check (("status" = 2) = ("cancelled_at" is not null)),

        -- Booking history needs the movie and screen: no hard delete while shows exist.
        constraint "show_movie_uuid_foreign"
          foreign key ("movie_uuid")
          references "${this.schema}"."movie" ("uuid")
          on update cascade
          on delete restrict,

        constraint "show_screen_uuid_foreign"
          foreign key ("screen_uuid")
          references "${this.schema}"."screen" ("uuid")
          on update cascade
          on delete restrict,

        -- Shows on one screen never overlap, cleaning gap included.
        -- Cancelled shows free their slot. '[)': back-to-back is allowed.
        constraint "show_screen_no_overlap_exclude" exclude using gist (
          "screen_uuid" with =,
          tstzrange("starts_at", "blocked_until", '[)') with &&
        ) where ("status" = 1)
      );
    `);

    this.addSql(`
      create index "show_movie_uuid_starts_at_index"
      on "${this.schema}"."show" ("movie_uuid", "starts_at")
      where "status" = 1;
    `);

    this.addSql(`
      create index "show_starts_at_index"
      on "${this.schema}"."show" ("starts_at")
      where "status" = 1;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."show";`);
  }
}
