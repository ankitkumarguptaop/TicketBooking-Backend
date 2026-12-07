/** What the ticket shows, copied from catalog at booking time. */
export interface ShowSnapshot {
  show_uuid: string;
  show_starts_at: Date;
  movie_uuid: string;
  movie_title: string;
  movie_poster_url: string | null;
  movie_language: string | null;
  movie_certificate: string | null;
  theatre_name: string;
  screen_name: string;
}

/** One chosen seat, priced at the moment of the hold. */
export interface BookingSeatInput {
  show_seat_uuid: string;
  seat_uuid: string;
  row_label: string;
  seat_number: number;
  category: string;
  price_amount_minor: number;
}

export interface CreateBookingInterface {
  user_uuid: string;
  show: ShowSnapshot;
  seats: BookingSeatInput[];
  currency: string;
  now: Date;
}

/** A payment the gateway confirmed (payment-management's PaymentSucceeded). */
export interface ReceivedPayment {
  payment_uuid: string;
  amount_minor: number;
  currency: string;
  /** When the money was taken: decides whether it was within the hold. */
  paid_at: Date;
}
