import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { DemoUserAccountSeeder } from './20261203110000-demo-user-account-seeder';
import { DemoAdminAccountSeeder } from './20261204120000-demo-admin-account-seeder';

export class DatabaseSeeder extends Seeder {
  async run(entityManager: EntityManager): Promise<void> {
    return this.call(entityManager, [
      DemoUserAccountSeeder,
      DemoAdminAccountSeeder,
    ]);
  }
}
