import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { AddScreenCommand } from './add-screen.command';
import { Screen } from '../../domain/screen/screen';
import { ScreenNameTaken } from '../../domain/screen/exceptions/exceptions';
import { TheatreNotFound } from '../../domain/theatre/exceptions/exceptions';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import {
  ScreenLayoutRecord,
  TheatreReadModel,
} from '../../infrastructure/repositories/theatre.read-model';

/** A new, empty screen; PUT /screens/:screen_uuid/layout gives it seats. */
@Injectable()
export class AddScreenHandler {
  constructor(
    private readonly screenRepository: ScreenRepository,
    private readonly theatreRepository: TheatreRepository,
    private readonly theatreReadModel: TheatreReadModel,
  ) {}

  async handle(command: AddScreenCommand): Promise<ScreenLayoutRecord> {
    const uuid = await this.add(command);
    return (await this.theatreReadModel.findScreenLayout(uuid))!;
  }

  @Transactional()
  private async add(command: AddScreenCommand): Promise<string> {
    const theatre = await this.theatreRepository.findByUuid(
      command.theatre_uuid,
    );
    if (!theatre) throw new TheatreNotFound();

    const screen = Screen.add({
      theatre_uuid: theatre.uuid,
      name: command.payload.name,
      now: new Date(),
    });
    // Friendly check; screen_theatre_uuid_name_unique is the backstop.
    if (await this.screenRepository.existsByName(theatre.uuid, screen.name)) {
      throw new ScreenNameTaken(screen.name);
    }

    await this.screenRepository.save(screen);
    return screen.uuid;
  }
}
