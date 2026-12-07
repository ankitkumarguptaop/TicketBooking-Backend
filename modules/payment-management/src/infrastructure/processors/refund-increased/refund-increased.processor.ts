import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { RequestRefundHandler } from '../../../features/request-refund/request-refund.handler';
import { RequestRefundCommand } from '../../../features/request-refund/request-refund.command';
import { RefundReason } from '../../../domain/payment/enums/refund-reason.enum';
import { BookingRefundIncreasedBody } from './refund-increased.interface';

/** Records the refund and its ProcessRefundCommand, with the inbox row, in one transaction. */
@Injectable()
export class RefundIncreasedProcessor {
  constructor(
    private readonly handler: RequestRefundHandler,
    private readonly inboxMessageRepository: PaymentManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(
    message: EventPayload<BookingRefundIncreasedBody>,
  ): Promise<void> {
    const body = message.body;
    await this.handler.handle(
      new RequestRefundCommand(
        body.booking_uuid,
        body.additional_refund_minor,
        RefundReason.REFUND_INCREASED,
        message.messageId,
      ),
    );

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
