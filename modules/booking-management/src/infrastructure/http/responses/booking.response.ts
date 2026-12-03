import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';

export interface RefundQuoteResponse {
  /** 100, 50 or 0. */
  percent: number;
  amount_minor: number;
}

export interface BookingSeatResponse {
  show_seat_uuid: string;
  seat_uuid: string;
  row: string;
  number: number;
  category: string;
  price_amount_minor: number;
}

export interface BookingResponse {
  uuid: string;
  user_uuid: string;
  show_uuid: string;
  show_starts_at: Date;
  movie_uuid: string;
  movie_title: string;
  movie_poster_url: string | null;
  movie_language: string | null;
  movie_certificate: string | null;
  theatre_name: string;
  screen_name: string;
  status: BookingStatus;
  seats: BookingSeatResponse[];
  convenience_fee_minor: number;
  /** Seat prices + convenience fee. */
  total_amount_minor: number;
  currency: string;
  hold_expires_at: Date;
  confirmed_at: Date | null;
  cancelled_at: Date | null;
  refund_amount_minor: number | null;
  created_at: Date;
  /** What cancelling now would refund; null when it can't be cancelled. */
  refund_quote: RefundQuoteResponse | null;
}
