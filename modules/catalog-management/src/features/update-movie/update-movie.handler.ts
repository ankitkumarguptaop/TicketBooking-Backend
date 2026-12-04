import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { UpdateMovieCommand } from './update-movie.command';
import { MovieNotFound } from '../../domain/movie/exceptions/exceptions';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import {
  MovieReadModel,
  MovieRecord,
} from '../../infrastructure/repositories/movie.read-model';

/** PATCH: only the fields sent change. The runtime is locked by upcoming shows. */
@Injectable()
export class UpdateMovieHandler {
  constructor(
    private readonly movieRepository: MovieRepository,
    private readonly showRepository: ShowRepository,
    private readonly movieReadModel: MovieReadModel,
  ) {}

  async handle(command: UpdateMovieCommand): Promise<MovieRecord> {
    await this.update(command);
    return (await this.movieReadModel.findByUuid(command.movie_uuid))!;
  }

  @Transactional()
  private async update(command: UpdateMovieCommand): Promise<void> {
    const movie = await this.movieRepository.findByUuid(command.movie_uuid);
    if (!movie) throw new MovieNotFound();

    const now = new Date();
    const has_upcoming_shows = await this.showRepository.hasUpcoming(
      { movie_uuid: movie.uuid },
      now,
    );
    movie.update(command.payload, now, has_upcoming_shows);

    await this.movieRepository.save(movie);
  }
}
