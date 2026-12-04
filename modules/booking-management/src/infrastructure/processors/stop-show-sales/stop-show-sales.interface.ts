/** Body of ticket-booking.show_cancelled (ShowCancelledEvent.getBody()). */
export interface StopShowSalesBody {
  show_uuid: string;
  screen_uuid: string;
  starts_at: string;
  ends_at: string;
  reason: string | null;
  cancelled_at: string;
}
