import { ListMoviesQueryParams } from './list-movies.validator';

export class ListMoviesQuery {
  constructor(public readonly params: ListMoviesQueryParams) {}
}
