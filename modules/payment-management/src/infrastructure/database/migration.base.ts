import { Migration } from '@mikro-orm/migrations';
import dotenv from 'dotenv';

dotenv.config();

export abstract class PaymentManagementMigration extends Migration {
  protected readonly schema =
    process.env.DB_PAYMENT_MANAGEMENT_SCHEMA ?? 'public';
}
