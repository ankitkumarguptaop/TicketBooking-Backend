import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { MovieRecord } from '../../repositories/movie.read-model';
import { MovieResponse } from '../responses/movie.response';

export class MovieTransformer extends Transformer<MovieRecord, MovieResponse> {
  transform(movie: MovieRecord): MovieResponse {
    return {
      uuid: movie.uuid,
      title: movie.title,
      description: movie.description,
      genres: movie.genres,
      language: movie.language,
      runtime_minutes: movie.runtime_minutes,
      certificate: movie.certificate,
      release_date: movie.release_date,
      poster_url: movie.poster_url,
      created_at: movie.created_at,
      updated_at: movie.updated_at,
    };
  }
}
