import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import {
  GatewayIntent,
  GatewayIntentStatus,
  GatewayRefund,
  GatewayRefundStatus,
  GatewayWebhookEvent,
  PaymentGateway,
} from 'modules/payment-management/src/domain/payment/interfaces/payment-gateway';
import {
  InvalidWebhookSignature,
  PaymentGatewayUnavailable,
} from 'modules/payment-management/src/domain/payment/exceptions/exceptions';

/**
 * Stripe (test mode) behind the PaymentGateway port.
 *
 *  - every call has a timeout (STRIPE_TIMEOUT_MS) and automatic retries with
 *    exponential backoff (STRIPE_MAX_NETWORK_RETRIES)
 *  - every write sends an idempotency key, so those retries, and ours, can't
 *    charge or refund twice
 *  - any Stripe failure becomes PaymentGatewayUnavailable (503) for HTTP, or a
 *    thrown error for a consumer, which then retries the message
 *  - the client is built on first use, so the app starts without Stripe keys
 */
@Injectable()
export class StripePaymentGateway implements PaymentGateway {
  private readonly logger = new Logger(StripePaymentGateway.name);
  private client: Stripe | null = null;

  constructor(private readonly configService: ConfigService) {}

  async createIntent(params: {
    idempotency_key: string;
    amount_minor: number;
    currency: string;
    payment_uuid: string;
    booking_uuid: string;
  }): Promise<GatewayIntent> {
    const intent = await this.call('create payment intent', () =>
      this.stripe().paymentIntents.create(
        {
          amount: params.amount_minor,
          currency: params.currency.toLowerCase(),
          automatic_payment_methods: { enabled: true },
          metadata: {
            payment_uuid: params.payment_uuid,
            booking_uuid: params.booking_uuid,
          },
        },
        { idempotencyKey: `payment-intent-${params.idempotency_key}` },
      ),
    );
    return this.toIntent(intent);
  }

  async retrieveIntent(gateway_payment_id: string): Promise<GatewayIntent> {
    const intent = await this.call('retrieve payment intent', () =>
      this.stripe().paymentIntents.retrieve(gateway_payment_id, {
        expand: ['latest_charge'],
      }),
    );
    return this.toIntent(intent);
  }

  async cancelIntent(gateway_payment_id: string): Promise<GatewayIntent> {
    try {
      const intent = await this.stripe().paymentIntents.cancel(
        gateway_payment_id,
        {},
        { idempotencyKey: `cancel-${gateway_payment_id}` },
      );
      return this.toIntent(intent);
    } catch (error) {
      // Already succeeded, processing or cancelled: Stripe refuses the
      // cancel. Ask what the state really is instead of failing.
      if (error instanceof Stripe.errors.StripeInvalidRequestError) {
        return this.retrieveIntent(gateway_payment_id);
      }
      throw this.unavailable('cancel payment intent', error);
    }
  }

  async createRefund(params: {
    idempotency_key: string;
    gateway_payment_id: string;
    amount_minor: number;
    refund_uuid: string;
  }): Promise<GatewayRefund> {
    const refund = await this.call('create refund', () =>
      this.stripe().refunds.create(
        {
          payment_intent: params.gateway_payment_id,
          amount: params.amount_minor,
          metadata: { refund_uuid: params.refund_uuid },
        },
        { idempotencyKey: `refund-${params.idempotency_key}` },
      ),
    );
    return this.toRefund(refund);
  }

  parseWebhook(
    raw_body: Buffer,
    signature: string | undefined,
  ): GatewayWebhookEvent {
    const secret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!secret) {
      throw new PaymentGatewayUnavailable('Stripe webhooks are not configured');
    }
    if (!signature || !raw_body?.length) throw new InvalidWebhookSignature();

    let event: Stripe.Event;
    try {
      event = this.stripe().webhooks.constructEvent(
        raw_body,
        signature,
        secret,
      );
    } catch {
      throw new InvalidWebhookSignature();
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object;
        return {
          id: event.id,
          kind: 'payment_succeeded',
          payment_uuid: intent.metadata?.payment_uuid ?? null,
          gateway_payment_id: intent.id,
          paid_at: new Date(event.created * 1000),
        };
      }
      case 'payment_intent.payment_failed': {
        const intent = event.data.object;
        return {
          id: event.id,
          kind: 'payment_attempt_failed',
          payment_uuid: intent.metadata?.payment_uuid ?? null,
          gateway_payment_id: intent.id,
          failure_reason: intent.last_payment_error?.message ?? null,
        };
      }
      case 'refund.created':
      case 'refund.updated':
      case 'refund.failed': {
        const refund = event.data.object;
        const mapped = this.toRefund(refund);
        return {
          id: event.id,
          kind: 'refund_updated',
          refund_uuid: refund.metadata?.refund_uuid ?? null,
          gateway_refund_id: mapped.gateway_refund_id,
          status: mapped.status,
          failure_reason: mapped.failure_reason,
        };
      }
      default:
        return { id: event.id, kind: 'ignored', type: event.type };
    }
  }

  private stripe(): Stripe {
    if (this.client) return this.client;

    const key = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!key) throw new PaymentGatewayUnavailable('Stripe is not configured');

    this.client = new Stripe(key, {
      timeout: Number(this.configService.get('STRIPE_TIMEOUT_MS', 10_000)),
      maxNetworkRetries: Number(
        this.configService.get('STRIPE_MAX_NETWORK_RETRIES', 2),
      ),
    });
    return this.client;
  }

  private async call<T>(action: string, request: () => Promise<T>): Promise<T> {
    try {
      return await request();
    } catch (error) {
      throw this.unavailable(action, error);
    }
  }

  private unavailable(action: string, error: unknown): Error {
    if (error instanceof PaymentGatewayUnavailable) return error;
    this.logger.error(`Stripe: ${action} failed`, error as Error);
    return new PaymentGatewayUnavailable();
  }

  private toIntent(intent: Stripe.PaymentIntent): GatewayIntent {
    const status = this.intentStatus(intent.status);
    return {
      gateway_payment_id: intent.id,
      client_secret: intent.client_secret ?? null,
      status,
      paid_at: status === 'succeeded' ? this.paidAt(intent) : null,
      last_failure_reason: intent.last_payment_error?.message ?? null,
    };
  }

  private intentStatus(
    status: Stripe.PaymentIntent.Status,
  ): GatewayIntentStatus {
    switch (status) {
      case 'succeeded':
        return 'succeeded';
      case 'canceled':
        return 'cancelled';
      case 'processing':
      case 'requires_capture':
        return 'processing';
      default:
        return 'requires_payment';
    }
  }

  /** When the charge was made; the intent's creation time as a fallback. */
  private paidAt(intent: Stripe.PaymentIntent): Date {
    const charge = intent.latest_charge;
    if (charge && typeof charge !== 'string') {
      return new Date(charge.created * 1000);
    }
    return new Date(intent.created * 1000);
  }

  private toRefund(refund: Stripe.Refund): GatewayRefund {
    let status: GatewayRefundStatus = 'pending';
    if (refund.status === 'succeeded') status = 'succeeded';
    if (refund.status === 'failed' || refund.status === 'canceled') {
      status = 'failed';
    }
    return {
      gateway_refund_id: refund.id,
      status,
      failure_reason: refund.failure_reason ?? null,
    };
  }
}
