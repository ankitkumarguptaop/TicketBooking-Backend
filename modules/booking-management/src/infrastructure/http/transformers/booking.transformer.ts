import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { refundQuoteFor } from 'modules/booking-management/src/domain/booking/policies/refund-policy';
import { BookingResponse } from '../responses/booking.response';

export class BookingTransformer extends Transformer<Booking, BookingResponse> {
  /** `now` decides the live refund quote. */
  constructor(private readonly now: Date = new Date()) {
    super();
  }

  transform(booking: Booking): BookingResponse {
    return {
      uuid: booking.uuid,
      user_uuid: booking.user_uuid,
      show_uuid: booking.show_uuid,
      show_starts_at: booking.show_starts_at,
      movie_uuid: booking.movie_uuid,
      movie_title: booking.movie_title,
      movie_poster_url: booking.movie_poster_url,
      movie_language: booking.movie_language,
      movie_certificate: booking.movie_certificate,
      theatre_name: booking.theatre_name,
      screen_name: booking.screen_name,
      status: booking.status,
      seats: booking.seats
        .getItems()
        .sort(
          (a, b) =>
            a.row_label.localeCompare(b.row_label) ||
            a.seat_number - b.seat_number,
        )
        .map((seat) => ({
          show_seat_uuid: seat.show_seat_uuid,
          seat_uuid: seat.seat_uuid,
          row: seat.row_label,
          number: seat.seat_number,
          category: seat.category,
          price_amount_minor: seat.price_amount_minor,
        })),
      convenience_fee_minor: booking.convenience_fee_minor,
      total_amount_minor: booking.total_amount_minor,
      currency: booking.currency,
      hold_expires_at: booking.hold_expires_at,
      confirmed_at: booking.confirmed_at,
      cancelled_at: booking.cancelled_at,
      refund_amount_minor: booking.refund_amount_minor,
      created_at: booking.created_at,
      refund_quote: refundQuoteFor(booking, this.now),
    };
  }
}
