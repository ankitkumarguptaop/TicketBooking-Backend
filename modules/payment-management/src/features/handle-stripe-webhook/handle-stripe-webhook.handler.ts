import { Inject, Injectable, Logger } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { HandleStripeWebhookCommand } from './handle-stripe-webhook.command';
import {
  PAYMENT_GATEWAY,
  type GatewayWebhookEvent,
  type PaymentGateway,
} from '../../domain/payment/interfaces/payment-gateway';
import { DEFAULT_GATEWAY, Payment } from '../../domain/payment/payment';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { ProcessedGatewayEventRepository } from '../../infrastructure/repositories/processed-gateway-event.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/**
 * Applies one Stripe event, exactly once.
 *
 *  - the signature is checked first (InvalidWebhookSignature -> 400): only
 *    Stripe can tell us money moved
 *  - the event id is recorded in processed_gateway_event in the SAME
 *    transaction as the change, so a redelivery is skipped, and a rollback
 *    leaves it unrecorded for Stripe's next attempt
 *  - any error -> 5xx -> Stripe retries with backoff for up to 3 days; the
 *    reconciliation job covers the case where it never gets through
 */
@Injectable()
export class HandleStripeWebhookHandler {
  private readonly logger = new Logger(HandleStripeWebhookHandler.name);

  constructor(
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly paymentRepository: PaymentRepository,
    private readonly processedGatewayEventRepository: ProcessedGatewayEventRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
  ) {}

  async handle(command: HandleStripeWebhookCommand): Promise<void> {
    const event = this.gateway.parseWebhook(
      command.raw_body,
      command.signature,
    );
    if (event.kind === 'ignored') return;

    await this.apply(event);
  }

  @Transactional()
  private async apply(event: GatewayWebhookEvent): Promise<void> {
    const first = await this.processedGatewayEventRepository.markProcessed(
      DEFAULT_GATEWAY,
      event.id,
      event.kind,
    );
    if (!first) {
      this.logger.log(`Stripe event ${event.id} already processed, skipped`);
      return;
    }

    const now = new Date();
    const payment = await this.findPayment(event);
    if (!payment) {
      // Not ours (another app on the same Stripe account) or not a payment event.
      this.logger.warn(`Stripe event ${event.id}: no matching payment`);
      return;
    }

    switch (event.kind) {
      case 'payment_succeeded':
        payment.attachGatewayPayment(event.gateway_payment_id, now);
        payment.succeed(event.paid_at, now);
        break;

      case 'payment_attempt_failed':
        payment.recordFailedAttempt(event.failure_reason, now);
        break;

      case 'refund_updated': {
        const refund =
          payment.refunds
            .getItems()
            .find((item) => item.uuid === event.refund_uuid) ??
          payment.findRefundByGatewayId(event.gateway_refund_id);
        // A refund made by hand in the Stripe dashboard: not ours to track.
        if (!refund) return;

        payment.attachGatewayRefund(refund.uuid, event.gateway_refund_id, now);
        if (event.status === 'succeeded') {
          payment.markRefundSucceeded(refund.uuid, now);
        } else if (event.status === 'failed') {
          payment.markRefundFailed(refund.uuid, event.failure_reason, now);
        }
        break;
      }
    }

    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
  }

  private async findPayment(
    event: GatewayWebhookEvent,
  ): Promise<Payment | null> {
    switch (event.kind) {
      case 'payment_succeeded':
      case 'payment_attempt_failed':
        return event.payment_uuid
          ? this.paymentRepository.findByUuid(event.payment_uuid)
          : this.paymentRepository.findByGatewayPaymentId(
              DEFAULT_GATEWAY,
              event.gateway_payment_id,
            );
      case 'refund_updated':
        return event.refund_uuid
          ? this.paymentRepository.findByRefundUuid(event.refund_uuid)
          : this.paymentRepository.findByGatewayRefundId(
              event.gateway_refund_id,
            );
      default:
        return null;
    }
  }
}
