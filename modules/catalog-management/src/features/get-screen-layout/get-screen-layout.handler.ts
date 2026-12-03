import { Injectable, NotFoundException } from '@nestjs/common';
import { GetScreenLayoutQuery } from './get-screen-layout.query';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';

@Injectable()
export class GetScreenLayoutHandler {
  constructor(private readonly readModel: TheatreReadModel) {}

  async handle(query: GetScreenLayoutQuery) {
    const record = await this.readModel.findScreenLayout(query.uuid);

    if (!record) throw new NotFoundException('Screen not found');

    return record;
  }
}
