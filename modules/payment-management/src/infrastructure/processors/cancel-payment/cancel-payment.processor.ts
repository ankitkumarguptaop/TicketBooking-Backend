import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { CancelPaymentHandler } from '../../../features/cancel-payment/cancel-payment.handler';
import { CancelPaymentCommand } from '../../../features/cancel-payment/cancel-payment.command';
import { BookingHoldReleasedBody } from './cancel-payment.interface';

/**
 * The hold ended: cancel the booking's open PaymentIntent. Stripe is called
 * outside any transaction; the handler is idempotent, so a crash before the
 * inbox row is written only means the next delivery finds nothing to do.
 */
@Injectable()
export class CancelPaymentProcessor {
  constructor(
    private readonly handler: CancelPaymentHandler,
    private readonly inboxMessageRepository: PaymentManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  async handle(message: EventPayload<BookingHoldReleasedBody>): Promise<void> {
    await this.handler.handle(
      new CancelPaymentCommand(message.body.booking_uuid),
    );
    await this.markHandled(message.messageId);
  }

  @Transactional()
  private async markHandled(message_id: string): Promise<void> {
    await this.inboxMessageRepository.storeInboxMessage({
      message_id,
      handler_name: this.getHandlerName(),
    });
  }
}
