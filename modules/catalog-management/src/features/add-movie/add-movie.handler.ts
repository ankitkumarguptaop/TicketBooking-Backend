import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { AddMovieCommand } from './add-movie.command';
import { Movie } from '../../domain/movie/movie';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import {
  MovieReadModel,
  MovieRecord,
} from '../../infrastructure/repositories/movie.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

@Injectable()
export class AddMovieHandler {
  constructor(
    private readonly movieRepository: MovieRepository,
    private readonly movieReadModel: MovieReadModel,
    private readonly outboxMessageRepository: CatalogManagementOutboxMessageRepository,
  ) {}

  async handle(command: AddMovieCommand): Promise<MovieRecord> {
    const uuid = await this.add(command);
    return (await this.movieReadModel.findByUuid(uuid))!;
  }

  @Transactional()
  private async add(command: AddMovieCommand): Promise<string> {
    const { payload } = command;
    const movie = Movie.add({
      title: payload.title,
      description: payload.description ?? null,
      genres: payload.genres ?? [],
      language: payload.language ?? null,
      runtime_minutes: payload.runtime_minutes ?? null,
      certificate: payload.certificate ?? null,
      release_date: payload.release_date ?? null,
      poster_url: payload.poster_url ?? null,
      now: new Date(),
    });

    await this.movieRepository.save(movie);
    await this.outboxMessageRepository.storeOutboxMessages(movie.getMessages());
    return movie.uuid;
  }
}
