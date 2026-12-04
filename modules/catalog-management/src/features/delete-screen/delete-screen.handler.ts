import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { DeleteScreenCommand } from './delete-screen.command';
import { ScreenNotFound } from '../../domain/screen/exceptions/exceptions';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';

/** Only a screen that never had a show; its seats go with it. */
@Injectable()
export class DeleteScreenHandler {
  constructor(
    private readonly screenRepository: ScreenRepository,
    private readonly showRepository: ShowRepository,
  ) {}

  @Transactional()
  async handle(command: DeleteScreenCommand): Promise<void> {
    const screen = await this.screenRepository.findByUuid(command.screen_uuid);
    if (!screen) throw new ScreenNotFound();

    screen.assertDeletable(
      await this.showRepository.hasAny({ screen_uuid: screen.uuid }),
    );

    await this.screenRepository.delete(screen);
  }
}
