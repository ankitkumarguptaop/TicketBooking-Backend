import { Injectable } from '@nestjs/common';
import { ListShowsQuery } from './list-shows.query';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';

@Injectable()
export class ListShowsHandler {
  constructor(private readonly readModel: ShowReadModel) {}

  async handle(query: ListShowsQuery) {
    return this.readModel.searchUpcoming(query.params, new Date());
  }
}
