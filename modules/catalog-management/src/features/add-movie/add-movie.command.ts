import { AddMovieValidator } from './add-movie.validator';

export class AddMovieCommand {
  constructor(public readonly payload: AddMovieValidator) {}
}
