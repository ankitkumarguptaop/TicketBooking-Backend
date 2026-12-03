import { MovieCertificate } from 'modules/catalog-management/src/domain/movie/enums/movie-certificate.enum';

export interface MovieResponse {
  uuid: string;
  title: string;
  description: string | null;
  genres: string[];
  language: string | null;
  runtime_minutes: number | null;
  certificate: MovieCertificate | null;
  release_date: string | null;
  poster_url: string | null;
  created_at: Date;
  updated_at: Date;
}
