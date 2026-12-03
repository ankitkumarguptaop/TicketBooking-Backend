/**
 * pending -> confirmed | expired | failed, confirmed -> cancelled.
 * Booking enforces the transitions (docs/REQUIREMENTS.md §4).
 */
export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  EXPIRED = 'expired',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}
