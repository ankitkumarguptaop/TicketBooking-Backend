import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { UpdateTheatreCommand } from './update-theatre.command';
import { TheatreNotFound } from '../../domain/theatre/exceptions/exceptions';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import {
  TheatreReadModel,
  TheatreRecord,
} from '../../infrastructure/repositories/theatre.read-model';

@Injectable()
export class UpdateTheatreHandler {
  constructor(
    private readonly theatreRepository: TheatreRepository,
    private readonly theatreReadModel: TheatreReadModel,
  ) {}

  async handle(command: UpdateTheatreCommand): Promise<TheatreRecord> {
    await this.update(command);
    return (await this.theatreReadModel.findByUuid(command.theatre_uuid))!;
  }

  @Transactional()
  private async update(command: UpdateTheatreCommand): Promise<void> {
    const theatre = await this.theatreRepository.findByUuid(
      command.theatre_uuid,
    );
    if (!theatre) throw new TheatreNotFound();

    theatre.update(command.payload, new Date());

    await this.theatreRepository.save(theatre);
  }
}
