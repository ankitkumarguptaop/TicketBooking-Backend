import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { CancelPaymentCommand } from './cancel-payment.command';
import {
  PAYMENT_GATEWAY,
  type GatewayIntent,
  type PaymentGateway,
} from '../../domain/payment/interfaces/payment-gateway';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayUnavailable } from '../../domain/payment/exceptions/exceptions';

/**
 * The booking's hold ended (expired, abandoned, show cancelled): stop the
 * PaymentIntent so the user can't pay for seats that are gone.
 *
 * Stripe decides the outcome, not us:
 *  - cancelled   -> payment cancelled
 *  - succeeded   -> the user paid just in time: record it. PaymentSucceeded
 *                   goes to booking, which rejects it, and the money is refunded
 *  - processing  -> no answer yet: throw, the message is retried later
 */
@Injectable()
export class CancelPaymentHandler {
  constructor(
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly paymentRepository: PaymentRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
  ) {}

  async handle(command: CancelPaymentCommand): Promise<void> {
    const payment = await this.paymentRepository.findActiveForBooking(
      command.booking_uuid,
    );
    if (!payment?.isOpen()) return;

    const intent = payment.gateway_payment_id
      ? await this.gateway.cancelIntent(payment.gateway_payment_id)
      : null;

    if (intent?.status === 'processing') {
      throw new PaymentGatewayUnavailable(
        `Payment ${payment.uuid} is still processing, will retry`,
      );
    }

    await this.settle(payment.uuid, intent);
  }

  /** intent null: Stripe was never asked, nothing can have been paid. */
  @Transactional()
  async settle(
    payment_uuid: string,
    intent: GatewayIntent | null,
  ): Promise<void> {
    const payment = (await this.paymentRepository.findByUuid(payment_uuid))!;
    if (!payment.isOpen()) return;

    const now = new Date();
    if (intent?.status === 'succeeded' && intent.paid_at) {
      payment.succeed(intent.paid_at, now);
    } else {
      payment.cancel(now);
    }

    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
  }
}
