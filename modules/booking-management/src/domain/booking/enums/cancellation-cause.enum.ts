/** Who ended a confirmed booking. Payment and notification react differently. */
export enum CancellationCause {
  /** The owner cancelled; RefundPolicy decided the refund. */
  USER = 'user',
  /** The cinema cancelled the show; everything paid is refunded. */
  SHOW_CANCELLED = 'show_cancelled',
}
