/**
 *   created ──succeed──▶ succeeded ──refund──▶ partially_refunded ──refund──▶ refunded
 *      │
 *      └──cancel──▶ cancelled   (the booking's hold ended before the money arrived)
 *
 * A decline is not a status: the user can retry the same PaymentIntent with
 * another card while the hold lasts (last_failure_reason keeps the message).
 */
export enum PaymentStatus {
  CREATED = 'created',
  SUCCEEDED = 'succeeded',
  CANCELLED = 'cancelled',
  PARTIALLY_REFUNDED = 'partially_refunded',
  REFUNDED = 'refunded',
}
