export enum HoldReleaseReason {
  /** Not paid within the hold window. */
  EXPIRED = 'expired',
  /** The user started a new booking for the same show, or let go of the hold. */
  ABANDONED = 'abandoned',
}
