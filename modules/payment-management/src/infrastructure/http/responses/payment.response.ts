export interface RefundResponse {
  uuid: string;
  amount_minor: number;
  reason: string;
  status: string;
  failure_reason: string | null;
  processed_at: Date | null;
  created_at: Date;
}

export interface PaymentResponse {
  uuid: string;
  booking_uuid: string;
  amount_minor: number;
  currency: string;
  status: string;
  gateway: string;
  last_failure_reason: string | null;
  refunded_amount_minor: number;
  refunds: RefundResponse[];
  paid_at: Date | null;
  cancelled_at: Date | null;
  created_at: Date;
}

/** POST /payments: client_secret is what Stripe Elements needs to confirm the payment. */
export interface StartedPaymentResponse {
  payment: PaymentResponse;
  /** null once the payment is no longer waiting for money. */
  client_secret: string | null;
}
