import { Injectable } from '@nestjs/common';
import { EntityManager, EntityRepository } from '@mikro-orm/postgresql';
import { Movie } from 'modules/catalog-management/src/domain/movie/movie';

@Injectable()
export class MovieRepository extends EntityRepository<Movie> {
  constructor(em: EntityManager) {
    super(em, Movie);
  }

  async save(movie: Movie): Promise<void> {
    await this.em.persist(movie).flush();
  }

  async delete(movie: Movie): Promise<void> {
    await this.em.remove(movie).flush();
  }

  async findByUuid(uuid: string): Promise<Movie | null> {
    return this.findOne({ uuid });
  }
}
