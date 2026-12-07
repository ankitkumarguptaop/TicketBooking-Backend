/** Body of ticket-booking.booking_refund_increased (booking-management's BookingRefundIncreasedEvent). */
export interface BookingRefundIncreasedBody {
  booking_uuid: string;
  user_uuid: string;
  show_uuid: string;
  additional_refund_minor: number;
  total_refund_minor: number;
  currency: string;
}
