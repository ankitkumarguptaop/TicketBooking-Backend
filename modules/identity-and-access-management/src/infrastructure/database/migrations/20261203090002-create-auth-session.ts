import { IdentityAndAccessManagementMigration } from '../migration.base';

export class CreateAuthSession20261203090002 extends IdentityAndAccessManagementMigration {
  async up(): Promise<void> {
    // revoked_reason: SessionRevocationReasonType (1..7)
    this.addSql(`
      create table "${this.schema}"."auth_session" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "user_uuid" uuid not null,
        "token_hash" varchar(64) not null,
        "device_name" varchar(100),
        "user_agent" varchar(512),
        "ip_address" varchar(45),
        "last_used_at" timestamptz not null,
        "idle_expires_at" timestamptz not null,
        "absolute_expires_at" timestamptz not null,
        "revoked_at" timestamptz,
        "revoked_reason" smallint,
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "auth_session_revoked_consistency_check"
          check (("revoked_at" is null) = ("revoked_reason" is null)),

        constraint "auth_session_idle_before_absolute_check"
          check ("idle_expires_at" <= "absolute_expires_at"),

        constraint "auth_session_user_uuid_foreign"
          foreign key ("user_uuid")
          references "${this.schema}"."user_account" ("uuid")
          on update cascade
          on delete cascade
      );
    `);

    // "My active sessions" and "revoke all of a user's sessions".
    this.addSql(`
      create index "auth_session_user_active_index"
      on "${this.schema}"."auth_session" ("user_uuid", "absolute_expires_at")
      where "revoked_at" is null;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`drop table if exists "${this.schema}"."auth_session";`);
  }
}
