import { Migration } from '@mikro-orm/migrations';
import dotenv from 'dotenv';

dotenv.config();

export abstract class BookingManagementMigration extends Migration {
  protected readonly schema =
    process.env.DB_BOOKING_MANAGEMENT_SCHEMA ?? 'public';
}
