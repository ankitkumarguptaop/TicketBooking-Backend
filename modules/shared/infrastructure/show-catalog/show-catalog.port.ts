/**
 * What booking-management needs to know about a show to hold its seats.
 * Implemented by catalog-management (read side), consumed by
 * booking-management: the only door between the two modules.
 */
export interface ShowSeatForBooking {
  seat_uuid: string;
  row: string;
  number: number;
  category: string;
  grid_row: number;
  grid_col: number;
  price_amount_minor: number;
  currency: string;
}

export interface ShowForBooking {
  show_uuid: string;
  starts_at: Date;
  is_scheduled: boolean;
  movie_uuid: string;
  movie_title: string;
  movie_poster_url: string | null;
  movie_language: string | null;
  movie_certificate: string | null;
  theatre_name: string;
  screen_name: string;
  seats: ShowSeatForBooking[];
}

export interface ShowCatalog {
  findShowForBooking(show_uuid: string): Promise<ShowForBooking | null>;
}

export const SHOW_CATALOG = Symbol('SHOW_CATALOG');
