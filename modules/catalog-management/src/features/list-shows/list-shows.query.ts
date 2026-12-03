import { ListShowsQueryParams } from './list-shows.validator';

export class ListShowsQuery {
  constructor(public readonly params: ListShowsQueryParams) {}
}
