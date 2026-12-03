/**
 * The booking fee on top of the ticket prices: 9% of the subtotal, rounded
 * to the nearest paisa (Rs 54 on Rs 600, as in the designs).
 */
export const ConvenienceFeePolicy = {
  RATE_PERCENT: 9,
  feeFor(subtotal_minor: number): number {
    return Math.round(
      (subtotal_minor * ConvenienceFeePolicy.RATE_PERCENT) / 100,
    );
  },
};
