import { SeedManager } from '@mikro-orm/seeder';
import { Migrator } from '@mikro-orm/migrations';
import { Options, PostgreSqlDriver } from '@mikro-orm/postgresql';
import { ConfigService } from '@nestjs/config';
import * as net from 'node:net';

require('dotenv').config();

// Node tries each resolved address for only 250 ms by default; a remote
// database (e.g. Neon in another region) can take longer than that to answer.
net.setDefaultAutoSelectFamilyAttemptTimeout(2000);

export default (contextName: string): Options => {
  const configService = new ConfigService();
  const moduleName = contextName === 'default' ? '**' : contextName;

  const contextSchemaMap = {
    'identity-and-access-management': configService.get<string>(
      'DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA',
    ),
    'catalog-management': configService.get<string>(
      'DB_CATALOG_MANAGEMENT_SCHEMA',
    ),
    'booking-management': configService.get<string>(
      'DB_BOOKING_MANAGEMENT_SCHEMA',
    ),
    'payment-management': configService.get<string>(
      'DB_PAYMENT_MANAGEMENT_SCHEMA',
    ),
  };
  return {
    driver: PostgreSqlDriver,
    host: configService.get<string>('DB_HOST'),
    port: configService.get<number>('DB_PORT'),
    user: configService.get<string>('DB_USER'),
    password: configService.get<string>('DB_PASSWORD'),
    dbName: configService.get<string>('DB_DATABASE'),
    driverOptions: {
      connection: { ssl: configService.get<string>('DB_SSL') === 'true' },
    },
    schema: contextSchemaMap[contextName],
    entities: [
      `dist/${moduleName}/src/infrastructure/database/**/*.entity.js`,
      'dist/shared/**/*.entity.js',
    ],
    migrations: {
      path: `dist/${moduleName}/src/infrastructure/database/migrations`,
      tableName: 'migrations',
      transactional: true,
    },
    seeder: {
      path: `dist/${moduleName}/src/infrastructure/database/seeders`,
      defaultSeeder: 'DatabaseSeeder',
    },
    extensions: [SeedManager, Migrator],
    ensureDatabase: false,
    forceUtcTimezone: true,
    debug: false,
  };
};
