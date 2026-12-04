/** Body of ticket-booking.cancel_booking_for_show (CancelBookingForShowCommand.getBody()). */
export interface CancelBookingForShowBody {
  booking_uuid: string;
  show_uuid: string;
  reason: string | null;
}
