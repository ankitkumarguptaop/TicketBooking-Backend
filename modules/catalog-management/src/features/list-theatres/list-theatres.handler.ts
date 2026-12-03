import { Injectable } from '@nestjs/common';
import { ListTheatresQuery } from './list-theatres.query';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';

@Injectable()
export class ListTheatresHandler {
  constructor(private readonly readModel: TheatreReadModel) {}

  async handle(query: ListTheatresQuery) {
    return this.readModel.search(query.params);
  }
}
