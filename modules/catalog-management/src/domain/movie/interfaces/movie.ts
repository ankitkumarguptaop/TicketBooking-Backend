import { MovieCertificate } from '../enums/movie-certificate.enum';

export interface MovieDetails {
  title: string;
  description: string | null;
  genres: string[];
  language: string | null;
  runtime_minutes: number | null;
  certificate: MovieCertificate | null;
  /** YYYY-MM-DD */
  release_date: string | null;
  poster_url: string | null;
}

export interface AddMovieInterface extends MovieDetails {
  now: Date;
}

/** undefined = leave as it is. */
export type MovieChanges = Partial<MovieDetails>;
