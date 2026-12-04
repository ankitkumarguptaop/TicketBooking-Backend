export enum HoldReleaseReason {
  /** Not paid within the hold window. */
  EXPIRED = 'expired',
  /** The user started a new booking for the same show, or let go of the hold. */
  ABANDONED = 'abandoned',
  /** The cinema cancelled the show before the hold was paid. */
  SHOW_CANCELLED = 'show_cancelled',
}
