import { Injectable } from '@nestjs/common';
import { ListMoviesQuery } from './list-movies.query';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';

@Injectable()
export class ListMoviesHandler {
  constructor(private readonly readModel: MovieReadModel) {}

  async handle(query: ListMoviesQuery) {
    return this.readModel.search(query.params);
  }
}
