import { Injectable, NotFoundException } from '@nestjs/common';
import { GetMovieQuery } from './get-movie.query';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';

@Injectable()
export class GetMovieHandler {
  constructor(private readonly readModel: MovieReadModel) {}

  async handle(query: GetMovieQuery) {
    const record = await this.readModel.findByUuid(query.uuid);

    if (!record) throw new NotFoundException('Movie not found');

    return record;
  }
}
