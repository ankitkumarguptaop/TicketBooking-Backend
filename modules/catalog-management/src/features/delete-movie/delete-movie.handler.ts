import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { DeleteMovieCommand } from './delete-movie.command';
import { MovieNotFound } from '../../domain/movie/exceptions/exceptions';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';

/** Only a movie that was never scheduled; show_movie_uuid_foreign (restrict) backs this up. */
@Injectable()
export class DeleteMovieHandler {
  constructor(
    private readonly movieRepository: MovieRepository,
    private readonly showRepository: ShowRepository,
  ) {}

  @Transactional()
  async handle(command: DeleteMovieCommand): Promise<void> {
    const movie = await this.movieRepository.findByUuid(command.movie_uuid);
    if (!movie) throw new MovieNotFound();

    movie.assertDeletable(
      await this.showRepository.hasAny({ movie_uuid: movie.uuid }),
    );

    await this.movieRepository.delete(movie);
  }
}
