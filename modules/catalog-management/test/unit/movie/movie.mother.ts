import { faker } from '@faker-js/faker';
import { Movie } from 'modules/catalog-management/src/domain/movie/movie';
import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';
import { MovieDetails } from 'modules/catalog-management/src/domain/movie/interfaces/movie';

export class MovieMother {
  private details: MovieDetails = {
    title: faker.lorem.words(3),
    description: faker.lorem.sentence(),
    genres: ['Drama', 'thriller'],
    language: 'hi',
    runtime_minutes: 142,
    certificate: MovieCertificate.UA_13,
    release_date: '2026-11-20',
    poster_url: null,
  };

  constructor(private readonly now: Date) {}

  public with(changes: Partial<MovieDetails>) {
    this.details = { ...this.details, ...changes };
    return this;
  }

  public get(): Movie {
    return Movie.add({ ...this.details, now: this.now });
  }
}
