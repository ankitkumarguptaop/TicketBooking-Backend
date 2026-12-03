import { SeedManager } from '@mikro-orm/seeder';
import { Migrator } from '@mikro-orm/migrations';
import { Options, PostgreSqlDriver } from '@mikro-orm/postgresql';
import { ConfigService } from '@nestjs/config';

require('dotenv').config();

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
  };

  const clientUrl = configService.get<string>('DATABASE_URL');

  return {
    driver: PostgreSqlDriver,
    ...(clientUrl
      ? { clientUrl }
      : {
          host: configService.get<string>('DB_HOST'),
          port: Number(configService.get<string>('DB_PORT') ?? 5432),
          user: configService.get<string>('DB_USER'),
          password: configService.get<string>('DB_PASSWORD'),
          dbName: configService.get<string>('DB_DATABASE'),
        }),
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
