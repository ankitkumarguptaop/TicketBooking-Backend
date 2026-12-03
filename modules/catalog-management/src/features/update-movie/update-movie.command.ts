import { UpdateMovieValidator } from './update-movie.validator';

export class UpdateMovieCommand {
  constructor(
    public readonly movie_uuid: string,
    public readonly payload: UpdateMovieValidator,
  ) {}
}
