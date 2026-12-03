import { IdentityAndAccessManagementMigration } from '../migration.base';

export class CreateAdminAccessRequest20261203090003 extends IdentityAndAccessManagementMigration {
  async up(): Promise<void> {
    // status: 1 pending, 2 approved, 3 rejected, 4 cancelled (AdminAccessRequestStatusType)
    this.addSql(`
      create table "${this.schema}"."admin_access_request" (
        "id" serial primary key,
        "uuid" uuid not null unique,
        "user_uuid" uuid not null,
        "reason" varchar(500) not null,
        "status" smallint not null default 1,
        "requested_at" timestamptz not null,
        "decided_at" timestamptz,
        "decided_by_uuid" uuid,
        "decision_note" varchar(500),
        "version" integer not null default 1,
        "created_at" timestamptz not null default now(),
        "updated_at" timestamptz not null default now(),

        constraint "admin_access_request_status_check"
          check ("status" in (1, 2, 3, 4)),

        constraint "admin_access_request_decided_at_check"
          check (("status" = 1) = ("decided_at" is null)),

        constraint "admin_access_request_decided_by_check"
          check (("status" in (2, 3)) = ("decided_by_uuid" is not null)),

        constraint "admin_access_request_user_uuid_foreign"
          foreign key ("user_uuid")
          references "${this.schema}"."user_account" ("uuid")
          on update cascade
          on delete cascade,

        constraint "admin_access_request_decided_by_uuid_foreign"
          foreign key ("decided_by_uuid")
          references "${this.schema}"."user_account" ("uuid")
          on update cascade
          on delete set null
      );
    `);

    // One pending request per user, even under concurrent submits.
    this.addSql(`
      create unique index "admin_access_request_one_pending_unique"
      on "${this.schema}"."admin_access_request" ("user_uuid")
      where "status" = 1;
    `);

    this.addSql(`
      create index "admin_access_request_status_requested_at_index"
      on "${this.schema}"."admin_access_request" ("status", "requested_at");
    `);
  }

  async down(): Promise<void> {
    this.addSql(
      `drop table if exists "${this.schema}"."admin_access_request";`,
    );
  }
}
