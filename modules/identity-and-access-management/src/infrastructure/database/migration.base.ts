import { Migration } from '@mikro-orm/migrations';
import dotenv from 'dotenv';

dotenv.config();

export abstract class IdentityAndAccessManagementMigration extends Migration {
  protected readonly schema =
    process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA ?? 'public';
}
