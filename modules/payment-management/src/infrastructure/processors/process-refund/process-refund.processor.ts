import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { ProcessRefundHandler } from '../../../features/process-refund/process-refund.handler';
import { ProcessRefundCommand } from '../../../features/process-refund/process-refund.command';
import { ProcessRefundBody } from './process-refund.interface';

/**
 * Asks Stripe for the refund (idempotency key = refund uuid), then records
 * the answer. Stripe down -> throws -> immediate retries, then the delayed
 * retry queue, then the error queue; the reconciliation job also picks up
 * refunds left pending.
 */
@Injectable()
export class ProcessRefundProcessor {
  constructor(
    private readonly handler: ProcessRefundHandler,
    private readonly inboxMessageRepository: PaymentManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  async handle(message: EventPayload<ProcessRefundBody>): Promise<void> {
    const { payment_uuid, refund_uuid } = message.body;
    await this.handler.handle(
      new ProcessRefundCommand(payment_uuid, refund_uuid),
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
