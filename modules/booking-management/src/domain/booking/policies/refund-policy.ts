import { BookingStatus } from '../enums/booking-status.enum';

const HOUR_MS = 60 * 60 * 1000;

export interface RefundQuote {
  /** 100, 50 or 0. */
  percent: number;
  amount_minor: number;
}

/**
 * How much of a cancelled booking is refunded (REQUIREMENTS F12):
 * full refund until 24 h before the show, half until 2 h before, nothing after.
 * Strategy object: swap it to change the rules without touching Booking.
 */
export const RefundPolicy = {
  quote(
    total_amount_minor: number,
    show_starts_at: Date,
    now: Date,
  ): RefundQuote {
    const ms_left = show_starts_at.getTime() - now.getTime();
    const percent =
      ms_left >= 24 * HOUR_MS ? 100 : ms_left >= 2 * HOUR_MS ? 50 : 0;
    // Round down: never refund more than the rule allows.
    return {
      percent,
      amount_minor: Math.floor((total_amount_minor * percent) / 100),
    };
  },
};

/**
 * What cancelling right now would refund, for display. null when the
 * booking can't be cancelled (not confirmed, or the show has started).
 * Booking.cancel() applies the same policy, so the quote and the refund match.
 */
export function refundQuoteFor(
  booking: {
    status: BookingStatus;
    total_amount_minor: number;
    show_starts_at: Date;
  },
  now: Date,
): RefundQuote | null {
  if (booking.status !== BookingStatus.CONFIRMED) return null;
  if (now.getTime() >= booking.show_starts_at.getTime()) return null;
  return RefundPolicy.quote(
    booking.total_amount_minor,
    booking.show_starts_at,
    now,
  );
}
