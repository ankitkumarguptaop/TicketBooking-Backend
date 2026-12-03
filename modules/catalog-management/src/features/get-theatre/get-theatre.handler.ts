import { Injectable, NotFoundException } from '@nestjs/common';
import { GetTheatreQuery } from './get-theatre.query';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';

@Injectable()
export class GetTheatreHandler {
  constructor(private readonly readModel: TheatreReadModel) {}

  async handle(query: GetTheatreQuery) {
    const record = await this.readModel.findByUuid(query.uuid);

    if (!record) throw new NotFoundException('Theatre not found');

    return record;
  }
}
