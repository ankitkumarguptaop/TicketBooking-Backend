import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';
import { LayoutSeat, PriceInput } from '../interfaces/show';

export interface ShowScheduledPayload {
  show_uuid: string;
  movie_uuid: string;
  screen_uuid: string;
  starts_at: Date;
  ends_at: Date;
  currency: string;
  prices: PriceInput[];
  seats: LayoutSeat[];
  scheduled_at: Date;
}

/**
 * Event-carried state transfer: the show's sellable snapshot (every seat and
 * the price of its category), so booking-management can put the seats on
 * sale without asking catalog. The contract between the two modules:
 * add fields, never rename or remove them.
 */
export class ShowScheduledEvent extends Event {
  type = 'ticket-booking.show_scheduled';

  constructor(payload: ShowScheduledPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as ShowScheduledPayload;
    return {
      show_uuid: payload.show_uuid,
      movie_uuid: payload.movie_uuid,
      screen_uuid: payload.screen_uuid,
      starts_at: payload.starts_at,
      ends_at: payload.ends_at,
      currency: payload.currency,
      prices: payload.prices.map((price) => ({
        category: price.category,
        amount_minor: price.amount_minor,
      })),
      seats: payload.seats.map((seat) => ({
        seat_uuid: seat.seat_uuid,
        row: seat.row,
        number: seat.number,
        category: seat.category,
        grid_row: seat.grid_row,
        grid_col: seat.grid_col,
      })),
      scheduled_at: payload.scheduled_at,
    };
  }
}
