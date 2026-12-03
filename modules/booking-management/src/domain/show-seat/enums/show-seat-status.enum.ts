/**
 * available -> held -> booked, held -> available (hold expired / payment
 * failed), booked -> available (booking cancelled).
 */
export enum ShowSeatStatus {
  AVAILABLE = 'available',
  HELD = 'held',
  BOOKED = 'booked',
}
