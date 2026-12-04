import { Injectable, NotFoundException } from '@nestjs/common';
import { GetShowQuery } from './get-show.query';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';

@Injectable()
export class GetShowHandler {
  constructor(private readonly readModel: ShowReadModel) {}

  async handle(query: GetShowQuery) {
    const record = await this.readModel.findByUuid(query.uuid);


    if (!record) throw new NotFoundException('Show not found');

    return record;
  }
}
