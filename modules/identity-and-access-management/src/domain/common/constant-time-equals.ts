/**
 * Compares two strings in time that depends only on their length, not on
 * where they first differ. Used for hash comparisons so an attacker cannot
 * learn a stored hash byte-by-byte from response timing.
 */
export function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
