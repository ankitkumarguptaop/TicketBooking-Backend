import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Identity context: verification / password-reset codes moved to Redis
 * (`identity:otp:<userId>:<channel>`, expires with the code), so the
 * Postgres table and its enum are gone. Codes are short-lived, so nothing
 * is migrated: anyone mid-verification just requests a new code.
 *
 * `down` recreates the empty table as it was after migrations 3 and 4.
 */
export class DropIdentityVerificationCodes1795700000000 implements MigrationInterface {
  name = 'DropIdentityVerificationCodes1795700000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Dropping the table also drops its index, check and FK constraints.
    await queryRunner.query(`DROP TABLE "identity"."verification_codes"`);
    await queryRunner.query(`DROP TYPE "identity"."verification_channel"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "identity"."verification_channel" AS ENUM ('EMAIL', 'PHONE', 'PASSWORD_RESET')`,
    );
    await queryRunner.query(`
      CREATE TABLE "identity"."verification_codes" (
        "id"          uuid                              NOT NULL,
        "user_id"     uuid                              NOT NULL,
        "channel"     "identity"."verification_channel" NOT NULL,
        "destination" character varying(320)            NOT NULL,
        "code_hash"   character(64)                     NOT NULL,
        "created_at"  TIMESTAMP WITH TIME ZONE          NOT NULL,
        "expires_at"  TIMESTAMP WITH TIME ZONE          NOT NULL,
        "attempts"    integer                           NOT NULL,
        "consumed_at" TIMESTAMP WITH TIME ZONE,
        "version"     integer                           NOT NULL,
        CONSTRAINT "pk_verification_codes" PRIMARY KEY ("id"),
        CONSTRAINT "ck_verification_codes_attempts" CHECK ("attempts" >= 0)
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "ix_verification_codes_user_channel_created"
        ON "identity"."verification_codes" ("user_id", "channel", "created_at")
    `);
    await queryRunner.query(`
      ALTER TABLE "identity"."verification_codes"
        ADD CONSTRAINT "fk_verification_codes_user"
        FOREIGN KEY ("user_id") REFERENCES "identity"."users" ("id")
        ON DELETE CASCADE ON UPDATE NO ACTION
    `);
  }
}
