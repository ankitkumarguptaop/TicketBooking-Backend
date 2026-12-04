import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { CancelShowCommand } from './cancel-show.command';
import { ShowNotFound } from '../../domain/show/exceptions/exceptions';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import {
  ShowReadModel,
  ShowRecord,
} from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/**
 * Step 1 of the show-cancellation saga. Only the show changes here; the
 * ShowCancelled event (same transaction, via the outbox) makes
 * booking-management stop sales and cancel + refund every booking.
 */
@Injectable()
export class CancelShowHandler {
  constructor(
    private readonly showRepository: ShowRepository,
    private readonly showReadModel: ShowReadModel,
    private readonly outboxMessageRepository: CatalogManagementOutboxMessageRepository,
  ) {}

  async handle(command: CancelShowCommand): Promise<ShowRecord> {
    await this.cancel(command);

    return (await this.showReadModel.findByUuid(command.show_uuid))!;
  }

  @Transactional()
  private async cancel(command: CancelShowCommand): Promise<void> {
    const show = await this.showRepository.findByUuid(command.show_uuid);
    if (!show) throw new ShowNotFound();

    show.cancel(new Date(), command.payload.reason ?? null);

    await this.showRepository.save(show);
    await this.outboxMessageRepository.storeOutboxMessages(show.getMessages());
  }
}
