import { randomUUID } from 'node:crypto';
import { ShowSeatStatus } from './enums/show-seat-status.enum';
import { ShowSeatSeed } from './interfaces/show-seat';

/**
 * One seat of one show, as booking-management sells it. Its status only
 * changes through the conditional UPDATEs in ShowSeatRepository
 * (WHERE status = 'available' ...), never by setting the field: that is
 * what makes "a seat is sold at most once" hold under concurrency.
 */
export class ShowSeat {
  id: number;
  uuid: string;
  show_uuid: string;
  seat_uuid: string;
  row_label: string;
  seat_number: number;
  category: string;
  grid_row: number;
  grid_col: number;
  price_amount_minor: number;
  currency: string;
  status: ShowSeatStatus;
  booking_uuid: string | null;
  version: number;
  created_at: Date;
  updated_at: Date;

  /** A seat that is for sale: copied in from the catalog. */
  static available(show_uuid: string, seed: ShowSeatSeed): ShowSeat {
    const showSeat = new ShowSeat();
    showSeat.uuid = randomUUID();
    showSeat.show_uuid = show_uuid;
    showSeat.seat_uuid = seed.seat_uuid;
    showSeat.row_label = seed.row;
    showSeat.seat_number = seed.number;
    showSeat.category = seed.category;
    showSeat.grid_row = seed.grid_row;
    showSeat.grid_col = seed.grid_col;
    showSeat.price_amount_minor = seed.price_amount_minor;
    showSeat.currency = seed.currency;
    showSeat.status = ShowSeatStatus.AVAILABLE;
    showSeat.booking_uuid = null;
    showSeat.version = 1;
    return showSeat;
  }
}
