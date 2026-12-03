import { Migration } from '@mikro-orm/migrations';
import dotenv from 'dotenv';

dotenv.config();

export abstract class CatalogManagementMigration extends Migration {
  protected readonly schema =
    process.env.DB_CATALOG_MANAGEMENT_SCHEMA ?? 'public';
}
