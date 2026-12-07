/** Body of ticket-booking.booking_hold_released (booking-management's BookingHoldReleasedEvent). */
export interface BookingHoldReleasedBody {
  booking_uuid: string;
  show_uuid: string;
  reason: string;
  released_at: string;
}
