import { IdentityAndAccessManagementMigration } from '../migration.base';

export class CreateInboxMessage20261203090005 extends IdentityAndAccessManagementMigration {
  async up(): Promise<void> {
    this.addSql(`
      CREATE TABLE "${this.schema}"."inbox_message" (
        "id"            SERIAL        PRIMARY KEY,
        "message_id"    UUID          NOT NULL,
        "handler_name"  VARCHAR(255)  NOT NULL,
        "handled_at"    TIMESTAMP     NOT NULL,
        "updated_at"    TIMESTAMP     NOT NULL
      );
    `);

    this.addSql(`
      CREATE UNIQUE INDEX "unique_inbox_message_handler"
      ON "${this.schema}"."inbox_message" ("message_id", "handler_name");
    `);
  }

  async down(): Promise<void> {
    this.addSql(`
      DROP TABLE IF EXISTS "${this.schema}"."inbox_message" CASCADE;
    `);
  }
}
