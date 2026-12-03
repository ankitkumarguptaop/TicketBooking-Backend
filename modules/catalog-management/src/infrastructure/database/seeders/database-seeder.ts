import { Seeder } from '@mikro-orm/seeder';
import { EntityManager } from '@mikro-orm/postgresql';
import { CatalogDemoSeeder } from './20261203100000-catalog-demo-seeder';

export class DatabaseSeeder extends Seeder {
  async run(entityManager: EntityManager): Promise<void> {
    return this.call(entityManager, [CatalogDemoSeeder]);
  }
}
