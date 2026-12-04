import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { AddTheatreCommand } from './add-theatre.command';
import { Theatre } from '../../domain/theatre/theatre';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import {
  TheatreReadModel,
  TheatreRecord,
} from '../../infrastructure/repositories/theatre.read-model';

@Injectable()
export class AddTheatreHandler {
  constructor(
    private readonly theatreRepository: TheatreRepository,
    private readonly theatreReadModel: TheatreReadModel,
  ) {}

  async handle(command: AddTheatreCommand): Promise<TheatreRecord> {
    const uuid = await this.add(command);
    return (await this.theatreReadModel.findByUuid(uuid))!;
  }

  @Transactional()
  private async add(command: AddTheatreCommand): Promise<string> {
    const theatre = Theatre.add({ ...command.payload, now: new Date() });

    await this.theatreRepository.save(theatre);
    return theatre.uuid;
  }
}
