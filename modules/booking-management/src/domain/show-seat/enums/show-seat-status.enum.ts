/**
 * available -> held -> booked, held -> available (hold expired / payment
 * failed), booked -> available (booking cancelled).
 * available | held | booked -> withdrawn when the show is cancelled
 * (terminal: a withdrawn seat is never sold).
 */
export enum ShowSeatStatus {
  AVAILABLE = 'available',
  HELD = 'held',
  BOOKED = 'booked',
  WITHDRAWN = 'withdrawn',
}
