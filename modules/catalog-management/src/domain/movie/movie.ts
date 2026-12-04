import { randomUUID } from 'node:crypto';
import { Event } from 'modules/shared/domain/common/event';
import { MovieCertificate } from './enums/movie-certificate.enum';
import {
  AddMovieInterface,
  MovieChanges,
  MovieDetails,
} from './interfaces/movie';
import {
  InvalidMovieTitle,
  MovieHasShows,
  MovieNotSchedulable,
  MovieRuntimeLocked,
} from './exceptions/exceptions';
import { MovieAddedEvent } from './events/movie-added.event';

const MESSAGES = Symbol('messages');

/**
 * A film in the catalog. It may be added with details missing (an upcoming
 * release); it can only be scheduled once runtime, language and
 * certificate are known.
 */
export class Movie {
  [MESSAGES]: Event[] = [];

  private get messages(): Event[] {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  title: string;
  description: string | null;
  genres: string[];
  language: string | null;
  runtime_minutes: number | null;
  certificate: MovieCertificate | null;
  release_date: string | null;
  poster_url: string | null;
  version: number;
  created_at: Date;
  updated_at: Date;

  static add(params: AddMovieInterface): Movie {
    const movie = new Movie();
    movie.uuid = randomUUID();
    movie.apply(params);
    movie.created_at = params.now;
    movie.updated_at = params.now;

    movie.messages.push(
      new MovieAddedEvent({
        movie_uuid: movie.uuid,
        title: movie.title,
        added_at: params.now,
      }),
    );
    return movie;
  }

  /**
   * Changes only the given fields. The runtime is locked while upcoming
   * shows exist: their end time and the screen's cleaning slot were
   * computed from it.
   */
  update(changes: MovieChanges, now: Date, has_upcoming_shows: boolean): void {
    const runtime_changes =
      changes.runtime_minutes !== undefined &&
      changes.runtime_minutes !== this.runtime_minutes;
    if (runtime_changes && has_upcoming_shows) throw new MovieRuntimeLocked();

    this.apply({
      title: changes.title ?? this.title,
      description:
        changes.description !== undefined
          ? changes.description
          : this.description,
      genres: changes.genres ?? this.genres,
      language:
        changes.language !== undefined ? changes.language : this.language,
      runtime_minutes:
        changes.runtime_minutes !== undefined
          ? changes.runtime_minutes
          : this.runtime_minutes,
      certificate:
        changes.certificate !== undefined
          ? changes.certificate
          : this.certificate,
      release_date:
        changes.release_date !== undefined
          ? changes.release_date
          : this.release_date,
      poster_url:
        changes.poster_url !== undefined ? changes.poster_url : this.poster_url,
    });
    this.updated_at = now;
  }

  /** Bookings keep pointing at the movie, so one that was ever shown stays. */
  assertDeletable(has_shows: boolean): void {
    if (has_shows) throw new MovieHasShows();
  }

  assertSchedulable(): void {
    const missing = [
      this.runtime_minutes ? null : 'runtime',
      this.language ? null : 'language',
      this.certificate ? null : 'certificate',
    ].filter((field): field is string => field !== null);
    if (missing.length) throw new MovieNotSchedulable(missing);
  }

  getMessages(): Event[] {
    return this[MESSAGES] || [];
  }

  private apply(details: MovieDetails): void {
    const title = details.title.trim();
    if (!title) throw new InvalidMovieTitle();

    this.title = title;
    this.description = details.description?.trim() || null;
    this.genres = [
      ...new Set(
        details.genres
          .map((genre) => genre.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];
    this.language = details.language;
    this.runtime_minutes = details.runtime_minutes;
    this.certificate = details.certificate;
    this.release_date = details.release_date;
    this.poster_url = details.poster_url;
  }
}
