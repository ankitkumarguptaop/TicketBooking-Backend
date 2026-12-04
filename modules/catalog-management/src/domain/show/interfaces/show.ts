import { SeatCategory } from '../../screen/enums/seat-category.enum';

/** What scheduling needs to know about the movie. null = not known yet. */
export interface MovieForScheduling {
  uuid: string;
  runtime_minutes: number | null;
  language: string | null;
  certificate: string | null;
}

/** One seat of the screen's layout, as the show snapshots it. */
export interface LayoutSeat {
  seat_uuid: string;
  row: string;
  number: number;
  category: SeatCategory;
  grid_row: number;
  grid_col: number;
}

export interface ScreenForScheduling {
  uuid: string;
  seats: LayoutSeat[];
}

export interface PriceInput {
  category: SeatCategory;
  amount_minor: number;
}

/** A time slot a show occupies on its screen: start until cleaning is done. */
export interface ScreenSlot {
  starts_at: Date;
  blocked_until: Date;
}

export interface ScheduleShowInterface {
  movie: MovieForScheduling;
  screen: ScreenForScheduling;
  starts_at: Date;
  prices: PriceInput[];
  currency: string;
  /** Scheduled shows on the same screen around this slot. */
  shows_on_screen: ScreenSlot[];
  now: Date;
}
