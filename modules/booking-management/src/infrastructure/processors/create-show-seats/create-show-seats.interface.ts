/**
 * Body of ticket-booking.show_scheduled as catalog-management publishes it
 * (ShowScheduledEvent.getBody()). Dates arrive as ISO strings.
 */
export interface CreateShowSeatsBody {
  show_uuid: string;
  movie_uuid: string;
  screen_uuid: string;
  starts_at: string;
  ends_at: string;
  currency: string;
  prices: { category: string; amount_minor: number }[];
  seats: {
    seat_uuid: string;
    row: string;
    number: number;
    category: string;
    grid_row: number;
    grid_col: number;
  }[];
  scheduled_at: string;
}
