import type { Booking } from '../booking/booking';
import { BookingSeatInput } from '../booking/interfaces/booking';

/** One seat of a booking, priced when it was held. Part of the Booking aggregate. */
export class BookingSeat {
  id: number;
  booking: Booking;
  show_seat_uuid: string;
  seat_uuid: string;
  row_label: string;
  seat_number: number;
  category: string;
  price_amount_minor: number;

  static of(booking: Booking, input: BookingSeatInput): BookingSeat {
    const seat = new BookingSeat();
    seat.booking = booking;
    seat.show_seat_uuid = input.show_seat_uuid;
    seat.seat_uuid = input.seat_uuid;
    seat.row_label = input.row_label;
    seat.seat_number = input.seat_number;
    seat.category = input.category;
    seat.price_amount_minor = input.price_amount_minor;
    return seat;
  }
}
