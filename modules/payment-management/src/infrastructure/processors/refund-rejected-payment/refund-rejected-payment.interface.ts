/** Body of ticket-booking.booking_rejected (booking-management's BookingRejectedEvent). */
export interface BookingRejectedBody {
  booking_uuid: string;
  payment_uuid: string;
  user_uuid: string;
  amount_minor: number;
  currency: string;
  reason: string;
}
