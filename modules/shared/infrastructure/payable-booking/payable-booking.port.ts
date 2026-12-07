/**
 * What payment-management needs to know about a booking before it asks the
 * gateway for money. Implemented by booking-management, consumed by
 * payment-management: the only synchronous door between the two modules
 * (everything else goes through events).
 *
 * The amount always comes from here, never from the client.
 */
export interface PayableBooking {
  booking_uuid: string;
  user_uuid: string;
  /** Only a pending booking whose hold is still running can be paid. */
  is_pending: boolean;
  hold_expires_at: Date;
  amount_minor: number;
  currency: string;
}

export interface PayableBookings {
  findForPayment(booking_uuid: string): Promise<PayableBooking | null>;
}

export const PAYABLE_BOOKINGS = Symbol('PAYABLE_BOOKINGS');
