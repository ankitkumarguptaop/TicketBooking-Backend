import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { SetScreenLayoutCommand } from './set-screen-layout.command';
import { ScreenNotFound } from '../../domain/screen/exceptions/exceptions';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import {
  ScreenLayoutRecord,
  TheatreReadModel,
} from '../../infrastructure/repositories/theatre.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/** PUT: the body is the complete layout. Locked while upcoming shows exist. */
@Injectable()
export class SetScreenLayoutHandler {
  constructor(
    private readonly screenRepository: ScreenRepository,
    private readonly showRepository: ShowRepository,
    private readonly theatreReadModel: TheatreReadModel,
    private readonly outboxMessageRepository: CatalogManagementOutboxMessageRepository,
  ) {}

  async handle(command: SetScreenLayoutCommand): Promise<ScreenLayoutRecord> {
    await this.setLayout(command);
    return (await this.theatreReadModel.findScreenLayout(command.screen_uuid))!;
  }

  @Transactional()
  private async setLayout(command: SetScreenLayoutCommand): Promise<void> {
    const screen = await this.screenRepository.findByUuid(command.screen_uuid);
    if (!screen) throw new ScreenNotFound();

    const now = new Date();
    const has_upcoming_shows = await this.showRepository.hasUpcoming(
      { screen_uuid: screen.uuid },
      now,
    );
    screen.setLayout(command.payload.seats, now, has_upcoming_shows);

    await this.screenRepository.saveWithLayout(screen);
    await this.outboxMessageRepository.storeOutboxMessages(
      screen.getMessages(),
    );
  }
}
