import { IdentityAndAccessManagementMigration } from '../migration.base';

export class CreateUserAccount20261203090001 extends IdentityAndAccessManagementMigration {
  async up(): Promise<void> {
    this.addSql(`create schema if not exists "${this.schema}";`);

    // role: 1 user, 2 admin, 3 super_admin (UserRoleType)
    this.addSql(`
      create table "${this.schema}"."user_account" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "email" varchar(320) not null unique,
        "password_hash" varchar(255) not null,
        "full_name" varchar(100) not null,
        "phone" varchar(16) not null,
        "role" smallint not null default 1,
        "email_verified_at" timestamptz,
        "phone_verified_at" timestamptz,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "user_account_role_check" check ("role" in (1, 2, 3))
      );
    `);

    // At most one super admin, whatever the seed command does.
    this.addSql(`
      create unique index "user_account_single_super_admin_unique"
      on "${this.schema}"."user_account" ("role")
      where "role" = 3;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."user_account";`);
  }
}
