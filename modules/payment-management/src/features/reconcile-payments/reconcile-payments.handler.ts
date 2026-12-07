import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Transactional } from '@mikro-orm/core';
import {
  PAYMENT_GATEWAY,
  type GatewayIntent,
  type PaymentGateway,
} from '../../domain/payment/interfaces/payment-gateway';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { CancelPaymentHandler } from '../cancel-payment/cancel-payment.handler';
import { ProcessRefundHandler } from '../process-refund/process-refund.handler';
import { ProcessRefundCommand } from '../process-refund/process-refund.command';

const BATCH_SIZE = 100;
const MINUTE = 60_000;

export interface ReconciliationReport {
  payments_checked: number;
  refunds_retried: number;
  failures: number;
}

/**
 * The safety net under the webhook. Webhooks can be lost (endpoint down for
 * longer than Stripe retries, a bad deploy, a wrong secret); this asks
 * Stripe directly and applies what it says.
 *
 *  1. payments still CREATED after PAYMENT_RECONCILE_AFTER_MINUTES:
 *     - Stripe says succeeded -> record it (PaymentSucceeded goes out)
 *     - Stripe says cancelled -> cancel
 *     - older than PAYMENT_ABANDON_AFTER_MINUTES (the hold is long over)
 *       and still unpaid -> cancel the intent, then the same as above
 *  2. refunds still PENDING after PAYMENT_RECONCILE_AFTER_MINUTES -> run
 *     ProcessRefundHandler again (same idempotency key, same Stripe refund)
 *
 * One small transaction per item; one failure is logged and the run goes on.
 */
@Injectable()
export class ReconcilePaymentsHandler {
  private readonly logger = new Logger(ReconcilePaymentsHandler.name);
  private readonly reconcile_after_ms: number;
  private readonly abandon_after_ms: number;

  constructor(
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly paymentRepository: PaymentRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
    private readonly cancelPaymentHandler: CancelPaymentHandler,
    private readonly processRefundHandler: ProcessRefundHandler,
    configService: ConfigService,
  ) {
    this.reconcile_after_ms =
      Number(configService.get('PAYMENT_RECONCILE_AFTER_MINUTES', 15)) * MINUTE;
    this.abandon_after_ms =
      Number(configService.get('PAYMENT_ABANDON_AFTER_MINUTES', 30)) * MINUTE;
  }

  async handle(now: Date): Promise<ReconciliationReport> {
    const report: ReconciliationReport = {
      payments_checked: 0,
      refunds_retried: 0,
      failures: 0,
    };

    const paymentUuids = await this.paymentRepository.findStaleOpenUuids(
      new Date(now.getTime() - this.reconcile_after_ms),
      BATCH_SIZE,
    );
    for (const uuid of paymentUuids) {
      try {
        await this.reconcilePayment(uuid, now);
        report.payments_checked++;
      } catch (error) {
        report.failures++;
        this.logger.error(`Reconciling payment ${uuid} failed`, error as Error);
      }
    }

    const refunds = await this.paymentRepository.findStalePendingRefunds(
      new Date(now.getTime() - this.reconcile_after_ms),
      BATCH_SIZE,
    );
    for (const { payment_uuid, refund_uuid } of refunds) {
      try {
        await this.processRefundHandler.handle(
          new ProcessRefundCommand(payment_uuid, refund_uuid),
        );
        report.refunds_retried++;
      } catch (error) {
        report.failures++;
        this.logger.error(
          `Retrying refund ${refund_uuid} failed`,
          error as Error,
        );
      }
    }

    return report;
  }

  private async reconcilePayment(uuid: string, now: Date): Promise<void> {
    const payment = await this.paymentRepository.findByUuid(uuid);
    if (!payment?.isOpen()) return;

    const abandoned =
      now.getTime() - payment.created_at.getTime() >= this.abandon_after_ms;

    // Stripe was never reached (crash before the intent was made): the user
    // never got a client secret, so nothing can have been paid.
    if (!payment.gateway_payment_id) {
      if (abandoned) await this.cancelPaymentHandler.settle(uuid, null);
      return;
    }

    let intent = await this.gateway.retrieveIntent(payment.gateway_payment_id);
    if (intent.status === 'requires_payment' && abandoned) {
      intent = await this.gateway.cancelIntent(payment.gateway_payment_id);
    }

    if (intent.status === 'succeeded' || intent.status === 'cancelled') {
      await this.cancelPaymentHandler.settle(uuid, intent);
    } else if (intent.last_failure_reason) {
      await this.recordFailure(uuid, intent);
    }
  }

  @Transactional()
  private async recordFailure(
    uuid: string,
    intent: GatewayIntent,
  ): Promise<void> {
    const payment = (await this.paymentRepository.findByUuid(uuid))!;
    payment.recordFailedAttempt(intent.last_failure_reason, new Date());
    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
  }
}
