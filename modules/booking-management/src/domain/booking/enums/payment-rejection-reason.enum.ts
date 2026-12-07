/** Why a booking refused a successful payment (BookingRejected). */
export enum PaymentRejectionReason {
  /** Paid after hold_expires_at. */
  HOLD_EXPIRED = 'hold_expired',
  /** The cinema cancelled the show before the payment arrived. */
  SHOW_CANCELLED = 'show_cancelled',
  /** Expired, cancelled, or confirmed by another payment. */
  BOOKING_NOT_PENDING = 'booking_not_pending',
  /** Amount or currency differ from the booking's total. */
  AMOUNT_MISMATCH = 'amount_mismatch',
}
