/** Body of ticket-booking.booking_cancelled (booking-management's BookingCancelledEvent). */
export interface BookingCancelledBody {
  booking_uuid: string;
  user_uuid: string;
  show_uuid: string;
  /** 'user' (RefundPolicy amount) or 'show_cancelled' (everything). */
  cause: string;
  refund_amount_minor: number;
  currency: string;
}
