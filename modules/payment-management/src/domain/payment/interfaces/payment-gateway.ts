/**
 * The payment provider, as payment-management sees it. Stripe implements it
 * (infrastructure/gateway); unit tests use a fake. Every call that changes
 * something takes an idempotency key, so retrying it can't charge or refund
 * twice.
 */
export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export type GatewayIntentStatus =
  'requires_payment' | 'processing' | 'succeeded' | 'cancelled';

export interface GatewayIntent {
  gateway_payment_id: string;
  /** Handed to the browser so Stripe Elements can confirm the payment. Never stored. */
  client_secret: string | null;
  status: GatewayIntentStatus;
  /** When the money was taken, if it was. */
  paid_at: Date | null;
  last_failure_reason: string | null;
}

export type GatewayRefundStatus = 'pending' | 'succeeded' | 'failed';

export interface GatewayRefund {
  gateway_refund_id: string;
  status: GatewayRefundStatus;
  failure_reason: string | null;
}

/** A verified webhook, reduced to what payment-management acts on. */
export type GatewayWebhookEvent =
  | {
      id: string;
      kind: 'payment_succeeded';
      payment_uuid: string | null;
      gateway_payment_id: string;
      paid_at: Date;
    }
  | {
      id: string;
      kind: 'payment_attempt_failed';
      payment_uuid: string | null;
      gateway_payment_id: string;
      failure_reason: string | null;
    }
  | {
      id: string;
      kind: 'refund_updated';
      refund_uuid: string | null;
      gateway_refund_id: string;
      status: GatewayRefundStatus;
      failure_reason: string | null;
    }
  | { id: string; kind: 'ignored'; type: string };

export interface PaymentGateway {
  createIntent(params: {
    idempotency_key: string;
    amount_minor: number;
    currency: string;
    payment_uuid: string;
    booking_uuid: string;
  }): Promise<GatewayIntent>;

  retrieveIntent(gateway_payment_id: string): Promise<GatewayIntent>;

  /** Already cancelled: returns it. Already succeeded: returns it as succeeded, doesn't throw. */
  cancelIntent(gateway_payment_id: string): Promise<GatewayIntent>;

  createRefund(params: {
    idempotency_key: string;
    gateway_payment_id: string;
    amount_minor: number;
    refund_uuid: string;
  }): Promise<GatewayRefund>;

  /** Throws InvalidWebhookSignature when the body wasn't signed by the provider. */
  parseWebhook(
    raw_body: Buffer,
    signature: string | undefined,
  ): GatewayWebhookEvent;
}
