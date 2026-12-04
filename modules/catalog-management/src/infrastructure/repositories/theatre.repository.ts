import { Injectable } from '@nestjs/common';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { Theatre } from 'modules/catalog-management/src/domain/theatre/theatre';

@Injectable()
export class TheatreRepository extends EntityRepository<Theatre> {
  constructor(em: EntityManager) {
    super(em, Theatre);
  }

  async save(theatre: Theatre): Promise<void> {
    await this.em.persist(theatre).flush();
  }

  async findByUuid(uuid: string): Promise<Theatre | null> {
    return this.findOne({ uuid });
  }
}
