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
 * Stripe (test mode) behind the PaymentGateway port, as a hosted Checkout
 * page: the browser is only sent to Stripe's URL, so no card data, Stripe.js
 * or client secret ever touches our site.
 *
 *  - the price comes from the payment (copied from the booking), never the client
 *  - the return URLs come from USER_APP_URL, never the request
 *  - gateway_payment_id is the Checkout Session id (cs_...). Payments started
 *    before Checkout hold a PaymentIntent id (pi_...) and keep working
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
    customer_email: string;
  }): Promise<GatewayIntent> {
    // Every parameter is derived from the payment, so a retry with the same
    // idempotency key sends the same request and gets the same session back.
    // No expires_at: Stripe wants 30+ minutes, the hold is 10, so the session
    // is expired when the hold ends instead (cancelIntent).
    const session = await this.call('create checkout session', () =>
      this.stripe().checkout.sessions.create(
        {
          mode: 'payment',
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency: params.currency.toLowerCase(),
                unit_amount: params.amount_minor,
                product_data: { name: 'Movie tickets' },
              },
            },
          ],
          customer_email: params.customer_email,
          client_reference_id: params.booking_uuid,
          // On the session only: the webhook matches checkout.session.* events.
          metadata: {
            payment_uuid: params.payment_uuid,
            booking_uuid: params.booking_uuid,
          },
          success_url: this.returnUrl(params.booking_uuid, true),
          cancel_url: this.returnUrl(params.booking_uuid, false),
        },
        { idempotencyKey: `checkout-session-${params.idempotency_key}` },
      ),
    );
    return this.toSessionIntent(session);
  }

  async retrieveIntent(gateway_payment_id: string): Promise<GatewayIntent> {
    if (this.isPaymentIntentId(gateway_payment_id)) {
      return this.retrievePaymentIntent(gateway_payment_id);
    }
    return this.toSessionIntent(await this.retrieveSession(gateway_payment_id));
  }

  async cancelIntent(gateway_payment_id: string): Promise<GatewayIntent> {
    if (this.isPaymentIntentId(gateway_payment_id)) {
      return this.cancelPaymentIntent(gateway_payment_id);
    }

    const session = await this.retrieveSession(gateway_payment_id);
    if (session.status === 'open') {
      try {
        await this.stripe().checkout.sessions.expire(
          gateway_payment_id,
          {},
          { idempotencyKey: `expire-${gateway_payment_id}` },
        );
      } catch (error) {
        // Completed meanwhile (paid just in time): Stripe refuses. Read the outcome below.
        if (!(error instanceof Stripe.errors.StripeInvalidRequestError)) {
          throw this.unavailable('expire checkout session', error);
        }
      }
    } else if (session.status === 'complete') {
      // A delayed method (bank transfer, some UPI) is still waiting: stop it too.
      const intent = this.expandedIntent(session);
      if (
        intent &&
        ['requires_payment_method', 'requires_action'].includes(intent.status)
      ) {
        await this.cancelPaymentIntent(intent.id);
      }
    }
    return this.toSessionIntent(await this.retrieveSession(gateway_payment_id));
  }

  private async retrievePaymentIntent(
    gateway_payment_id: string,
  ): Promise<GatewayIntent> {
    const intent = await this.call('retrieve payment intent', () =>
      this.stripe().paymentIntents.retrieve(gateway_payment_id, {
        expand: ['latest_charge'],
      }),
    );
    return this.toIntent(intent);
  }

  private async cancelPaymentIntent(
    gateway_payment_id: string,
  ): Promise<GatewayIntent> {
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
        return this.retrievePaymentIntent(gateway_payment_id);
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
    const payment_intent = await this.paymentIntentIdFor(
      params.gateway_payment_id,
    );
    const refund = await this.call('create refund', () =>
      this.stripe().refunds.create(
        {
          payment_intent,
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
      // Paid on the Checkout page. A delayed method completes unpaid first,
      // then sends async_payment_succeeded (or _failed).
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object;
        if (session.payment_status !== 'paid') {
          return { id: event.id, kind: 'ignored', type: event.type };
        }
        return {
          id: event.id,
          kind: 'payment_succeeded',
          payment_uuid: session.metadata?.payment_uuid ?? null,
          gateway_payment_id: session.id,
          paid_at: new Date(event.created * 1000),
        };
      }
      case 'checkout.session.async_payment_failed': {
        const session = event.data.object;
        return {
          id: event.id,
          kind: 'payment_attempt_failed',
          payment_uuid: session.metadata?.payment_uuid ?? null,
          gateway_payment_id: session.id,
          failure_reason: 'Your bank did not approve the payment.',
        };
      }
      // PaymentIntent events: only for payments started before Checkout. The
      // ones Checkout creates carry no payment_uuid and are covered above.
      case 'payment_intent.succeeded': {
        const intent = event.data.object;
        if (!intent.metadata?.payment_uuid) {
          return { id: event.id, kind: 'ignored', type: event.type };
        }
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
        if (!intent.metadata?.payment_uuid) {
          return { id: event.id, kind: 'ignored', type: event.type };
        }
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

  private isPaymentIntentId(gateway_payment_id: string): boolean {
    return gateway_payment_id.startsWith('pi_');
  }

  private retrieveSession(id: string): Promise<Stripe.Checkout.Session> {
    return this.call('retrieve checkout session', () =>
      this.stripe().checkout.sessions.retrieve(id, {
        expand: ['payment_intent.latest_charge'],
      }),
    );
  }

  /** Refunds are made on the PaymentIntent, which Checkout creates when the customer pays. */
  private async paymentIntentIdFor(
    gateway_payment_id: string,
  ): Promise<string> {
    if (this.isPaymentIntentId(gateway_payment_id)) return gateway_payment_id;
    const session = await this.retrieveSession(gateway_payment_id);
    const intent = session.payment_intent;
    if (!intent) {
      throw new PaymentGatewayUnavailable(
        `Checkout session ${gateway_payment_id} has no payment to refund`,
      );
    }
    return typeof intent === 'string' ? intent : intent.id;
  }

  private expandedIntent(
    session: Stripe.Checkout.Session,
  ): Stripe.PaymentIntent | null {
    const intent = session.payment_intent;
    return intent && typeof intent !== 'string' ? intent : null;
  }

  /** Where Stripe sends the customer back. From config only: never from a request. */
  private returnUrl(booking_uuid: string, paid: boolean): string {
    const base = this.configService
      .get<string>('USER_APP_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');
    const url = `${base}/checkout/${encodeURIComponent(booking_uuid)}`;
    // "returned" only switches the page to waiting; the webhook decides if it's paid.
    return paid ? `${url}?payment=returned` : url;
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

  private toSessionIntent(session: Stripe.Checkout.Session): GatewayIntent {
    const intent = this.expandedIntent(session);
    const status = this.sessionStatus(session, intent);
    return {
      gateway_payment_id: session.id,
      checkout_url: session.status === 'open' ? session.url : null,
      status,
      paid_at:
        status === 'succeeded'
          ? intent
            ? this.paidAt(intent)
            : new Date(session.created * 1000)
          : null,
      last_failure_reason: intent?.last_payment_error?.message ?? null,
    };
  }

  private sessionStatus(
    session: Stripe.Checkout.Session,
    intent: Stripe.PaymentIntent | null,
  ): GatewayIntentStatus {
    if (session.payment_status === 'paid') return 'succeeded';
    if (session.status === 'expired') return 'cancelled';
    if (session.status === 'open') return 'requires_payment';
    // Complete but unpaid: a delayed method. Its PaymentIntent tells how it's going.
    if (!intent) return 'processing';
    return this.intentStatus(intent.status);
  }

  private toIntent(intent: Stripe.PaymentIntent): GatewayIntent {
    const status = this.intentStatus(intent.status);
    return {
      gateway_payment_id: intent.id,
      // Old Elements payments: there is no hosted page to send anyone to.
      checkout_url: null,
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
