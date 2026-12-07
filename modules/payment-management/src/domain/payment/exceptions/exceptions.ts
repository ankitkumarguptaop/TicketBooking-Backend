import { PaymentStatus } from '../enums/payment-status.enum';

export class PaymentNotFound extends Error {
  constructor() {
    super('Payment not found');
    this.name = 'PaymentNotFound';
  }
}

/** Not the user's booking, not pending any more, or its hold is over. */
export class BookingNotPayable extends Error {
  constructor() {
    super(
      "This booking can't be paid (not found, not pending, or the hold has expired)",
    );
    this.name = 'BookingNotPayable';
  }
}

export class InvalidPaymentTransition extends Error {
  constructor(from: PaymentStatus, action: string) {
    super(`A ${from} payment can't be ${action}`);
    this.name = 'InvalidPaymentTransition';
  }
}

export class InvalidPaymentAmount extends Error {
  constructor() {
    super('A payment amount must be a positive whole number of minor units');
    this.name = 'InvalidPaymentAmount';
  }
}

/** Total refunds would exceed what was paid. */
export class RefundExceedsPayment extends Error {
  constructor(refundable_minor: number) {
    super(`At most ${refundable_minor} (minor units) can still be refunded`);
    this.name = 'RefundExceedsPayment';
  }
}

export class RefundNotFound extends Error {
  constructor() {
    super('Refund not found');
    this.name = 'RefundNotFound';
  }
}

/** The Stripe-Signature header is missing or doesn't match the body. */
export class InvalidWebhookSignature extends Error {
  constructor() {
    super('Webhook signature verification failed');
    this.name = 'InvalidWebhookSignature';
  }
}

/** The gateway timed out or answered with an error after its retries. */
export class PaymentGatewayUnavailable extends Error {
  constructor(
    message = 'The payment provider is not reachable, please try again',
  ) {
    super(message);
    this.name = 'PaymentGatewayUnavailable';
  }
}
