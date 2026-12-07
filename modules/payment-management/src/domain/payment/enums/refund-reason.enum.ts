export enum RefundReason {
  /** The owner cancelled; RefundPolicy (in booking) chose the amount. */
  BOOKING_CANCELLED = 'booking_cancelled',
  /** The cinema cancelled the show: everything back. */
  SHOW_CANCELLED = 'show_cancelled',
  /** Top-up after a partial refund, when the show was cancelled later. */
  REFUND_INCREASED = 'refund_increased',
  /** The money arrived after the hold ended: the booking rejected it. */
  LATE_PAYMENT = 'late_payment',
}
