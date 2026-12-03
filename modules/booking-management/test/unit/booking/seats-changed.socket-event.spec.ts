import { SeatsChangedSocketEvent } from 'modules/booking-management/src/domain/booking/socket-events/seats-changed.socket-event';
import { ShowSeatStatus } from 'modules/booking-management/src/domain/show-seat/enums/show-seat-status.enum';
import { BookingMother } from './booking.mother';

jest.mock('@mikro-orm/core', () => {
  class MockCollection<T> {
    private items: T[] = [];
    public readonly add = jest.fn((item: T) => {
      this.items.push(item);
      return item;
    });
    public readonly getItems = jest.fn(() => this.items);
  }

  return {
    ...jest.requireActual('@mikro-orm/core'),
    Collection: MockCollection,
  };
});

const now = new Date('2026-12-01T10:00:00Z');

describe('SeatsChangedSocketEvent', () => {
  it('goes to the show room, with each seat as held while pending', () => {
    const booking = new BookingMother(now).withSeats(2).get();

    const event = new SeatsChangedSocketEvent(booking);

    expect(event.getRooms()).toEqual([`show:${booking.show_uuid}`]);
    expect(event.getBody()).toEqual({
      show_uuid: booking.show_uuid,
      seats: booking.seats.getItems().map((seat) => ({
        uuid: seat.show_seat_uuid,
        status: ShowSeatStatus.HELD,
      })),
    });
  });

  it('frees the seats once the hold is abandoned', () => {
    const booking = new BookingMother(now).withSeats(1).get();
    booking.abandon(now);

    const body = new SeatsChangedSocketEvent(booking).getBody();

    expect(body.seats[0].status).toBe(ShowSeatStatus.AVAILABLE);
  });

  it('never exposes who booked', () => {
    const booking = new BookingMother(now).get();

    const body = JSON.stringify(new SeatsChangedSocketEvent(booking).getBody());

    expect(body).not.toContain(booking.user_uuid);
    expect(body).not.toContain(booking.uuid);
  });
});
