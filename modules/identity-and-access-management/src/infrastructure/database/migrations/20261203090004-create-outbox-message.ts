import { IdentityAndAccessManagementMigration } from '../migration.base';

export class CreateOutboxMessage20261203090004 extends IdentityAndAccessManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE "${this.schema}"."outbox_message" (
        "id"           SERIAL        PRIMARY KEY,
        "message_id"   UUID          NOT NULL UNIQUE,
        "exchange"     VARCHAR(255)  NOT NULL,
        "routing_key"  VARCHAR(255)  NOT NULL,
        "type"         VARCHAR(255)  NOT NULL,
        "headers"      JSON          NOT NULL,
        "properties"   JSON          NOT NULL,
        "body"         JSON          NOT NULL,
        "status"       SMALLINT      NOT NULL DEFAULT 0,
        "sent_at"      TIMESTAMP,
        "created_at"   TIMESTAMP     NOT NULL DEFAULT now(),
        "updated_at"   TIMESTAMP     NOT NULL DEFAULT now()
      );
    `);

    this.addSql(`
      CREATE INDEX "outbox_message_pending_index"
      ON "${this.schema}"."outbox_message" ("id")
      WHERE "status" = 0;
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP TABLE IF EXISTS "${this.schema}"."outbox_message" CASCADE;
    `);
  }
}
