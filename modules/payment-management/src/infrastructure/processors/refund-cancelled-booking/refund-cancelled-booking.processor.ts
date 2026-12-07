import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { RequestRefundHandler } from '../../../features/request-refund/request-refund.handler';
import { RequestRefundCommand } from '../../../features/request-refund/request-refund.command';
import { RefundReason } from '../../../domain/payment/enums/refund-reason.enum';
import { BookingCancelledBody } from './refund-cancelled-booking.interface';

/** Records the refund and its ProcessRefundCommand, with the inbox row, in one transaction. */
@Injectable()
export class RefundCancelledBookingProcessor {
  constructor(
    private readonly handler: RequestRefundHandler,
    private readonly inboxMessageRepository: PaymentManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<BookingCancelledBody>): Promise<void> {
    const body = message.body;
    await this.handler.handle(
      new RequestRefundCommand(
        body.booking_uuid,
        body.refund_amount_minor,
        body.cause === 'show_cancelled'
          ? RefundReason.SHOW_CANCELLED
          : RefundReason.BOOKING_CANCELLED,
        message.messageId,
      ),
    );

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
