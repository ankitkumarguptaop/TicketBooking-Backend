import { faker } from '@faker-js/faker';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import {
  BookingSeatInput,
  ShowSnapshot,
} from 'modules/booking-management/src/domain/booking/interfaces/booking';

export class BookingMother {
  private starts_in_ms = 48 * 60 * 60 * 1000;
  private seat_count = 3;
  private price_minor = 20000;

  constructor(private readonly now: Date) {}

  public showStartsIn(ms: number) {
    this.starts_in_ms = ms;
    return this;
  }

  public withSeats(count: number, price_minor = 20000) {
    this.seat_count = count;
    this.price_minor = price_minor;
    return this;
  }

  public show(): ShowSnapshot {
    return {
      show_uuid: faker.string.uuid(),
      show_starts_at: new Date(this.now.getTime() + this.starts_in_ms),
      movie_uuid: faker.string.uuid(),
      movie_title: faker.lorem.words(2),
      movie_poster_url: null,
      movie_language: 'en',
      movie_certificate: 'ua_13',
      theatre_name: faker.company.name(),
      screen_name: 'Screen 3',
    };
  }

  public seats(): BookingSeatInput[] {
    return Array.from({ length: this.seat_count }, (_, index) => ({
      show_seat_uuid: faker.string.uuid(),
      seat_uuid: faker.string.uuid(),
      row_label: 'H',
      seat_number: index + 1,
      category: 'regular',
      price_amount_minor: this.price_minor,
    }));
  }

  /** A fresh pending booking (holds its seats). */
  public get(): Booking {
    return Booking.create({
      user_uuid: faker.string.uuid(),
      show: this.show(),
      seats: this.seats(),
      currency: 'INR',
      now: this.now,
    });
  }
}
