import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { ProcessRefundCommand } from './process-refund.command';
import {
  PAYMENT_GATEWAY,
  type GatewayRefund,
  type PaymentGateway,
} from '../../domain/payment/interfaces/payment-gateway';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentNotFound } from '../../domain/payment/exceptions/exceptions';

/**
 * Step 2 of a refund: ask the gateway, then record its answer. Used by the
 * process_refund consumer and by the reconciliation job.
 *
 * The idempotency key is the refund uuid: calling this again after a crash,
 * a timeout or a redelivery returns the SAME Stripe refund, never a second one.
 * A refund that is no longer pending is left alone.
 */
@Injectable()
export class ProcessRefundHandler {
  constructor(
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly paymentRepository: PaymentRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
  ) {}

  async handle(command: ProcessRefundCommand): Promise<void> {
    const payment = await this.paymentRepository.findByUuid(
      command.payment_uuid,
    );
    if (!payment) throw new PaymentNotFound();

    const refund = payment.refundFor(command.refund_uuid);
    if (!refund.isPending()) return;

    const result = await this.gateway.createRefund({
      idempotency_key: refund.uuid,
      gateway_payment_id: payment.gateway_payment_id!,
      amount_minor: refund.amount_minor,
      refund_uuid: refund.uuid,
    });

    await this.record(command, result);
  }

  @Transactional()
  private async record(
    command: ProcessRefundCommand,
    result: GatewayRefund,
  ): Promise<void> {
    // Reload: the webhook may have settled it while Stripe was answering.
    const payment = (await this.paymentRepository.findByUuid(
      command.payment_uuid,
    ))!;
    const now = new Date();

    payment.attachGatewayRefund(
      command.refund_uuid,
      result.gateway_refund_id,
      now,
    );
    if (result.status === 'succeeded') {
      payment.markRefundSucceeded(command.refund_uuid, now);
    } else if (result.status === 'failed') {
      payment.markRefundFailed(command.refund_uuid, result.failure_reason, now);
    }
    // pending: the refund.updated webhook (or reconciliation) finishes it.

    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
  }
}
