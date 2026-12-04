import { Injectable } from '@nestjs/common';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { BookableShow } from 'modules/booking-management/src/domain/bookable-show/bookable-show';

@Injectable()
export class BookableShowRepository extends EntityRepository<BookableShow> {
  constructor(em: EntityManager) {
    super(em, BookableShow);
  }

  async save(show: BookableShow): Promise<void> {
    await this.em.persist(show).flush();
  }

  async findByUuid(uuid: string): Promise<BookableShow | null> {
    return this.findOne({ uuid });
  }
}
