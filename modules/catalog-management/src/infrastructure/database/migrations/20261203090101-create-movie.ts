import { CatalogManagementMigration } from '../migration.base';

export class CreateMovie20261203090101 extends CatalogManagementMigration {
  async up(): Promise<void> {
    this.addSql(`create schema if not exists "${this.schema}";`);

    // certificate: 1 u, 2 ua_7, 3 ua_13, 4 ua_16, 5 a, 6 s (MovieCertificateType)
    this.addSql(`
      create table "${this.schema}"."movie" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "title" varchar(200) not null,
        "description" text,
        "genres" varchar(30)[] not null default '{}',
        "language" varchar(2),
        "runtime_minutes" integer,
        "certificate" smallint,
        "release_date" date,
        "poster_url" varchar(2048),
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "movie_runtime_minutes_check"
          check ("runtime_minutes" between 1 and 600),

        constraint "movie_language_check"
          check ("language" ~ '^[a-z]{2}$'),

        constraint "movie_certificate_check"
          check ("certificate" in (1, 2, 3, 4, 5, 6))
      );
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."movie";`);
  }
}
