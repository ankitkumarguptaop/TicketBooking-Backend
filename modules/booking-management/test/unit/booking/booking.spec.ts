import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';
import {
  BookingHoldExpired,
  BookingNotCancellable,
  InvalidBookingTransition,
  SeatCountOutOfRange,
  ShowNotBookable,
} from 'modules/booking-management/src/domain/booking/exceptions/exceptions';
import { RefundPolicy } from 'modules/booking-management/src/domain/booking/policies/refund-policy';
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

const HOUR = 60 * 60 * 1000;
const now = new Date('2026-12-01T10:00:00Z');
const after = (ms: number) => new Date(now.getTime() + ms);

const messageTypes = (booking: Booking) =>
  booking.getMessages().map((message) => message.getType());

describe('Booking', () => {
  describe('create', () => {
    it('holds the seats for 10 minutes and totals the prices', () => {
      const booking = new BookingMother(now).get();

      expect(booking.status).toBe(BookingStatus.PENDING);
      // Rs 600 of seats + 9% fee (Rs 54).
      expect(booking.convenience_fee_minor).toBe(5400);
      expect(booking.total_amount_minor).toBe(65400);
      expect(booking.seat_count).toBe(3);
      expect(booking.hold_expires_at.getTime() - now.getTime()).toBe(
        10 * 60 * 1000,
      );
      expect(messageTypes(booking)).toEqual(['ticket-booking.seats_held']);
      expect(booking.getSocketEvents().map((event) => event.event)).toEqual([
        'seats-changed',
      ]);
    });

    it('refuses 0 or more than 10 seats', () => {
      expect(() => new BookingMother(now).withSeats(0).get()).toThrow(
        SeatCountOutOfRange,
      );
      expect(() => new BookingMother(now).withSeats(11).get()).toThrow(
        SeatCountOutOfRange,
      );
    });

    it('refuses a show that has already started', () => {
      expect(() => new BookingMother(now).showStartsIn(-1).get()).toThrow(
        ShowNotBookable,
      );
    });
  });

  describe('confirm', () => {
    it('confirms within the hold window', () => {
      const booking = new BookingMother(now).get();

      booking.confirm(after(5 * 60 * 1000));

      expect(booking.status).toBe(BookingStatus.CONFIRMED);
      expect(booking.confirmed_at).not.toBeNull();
      expect(messageTypes(booking)).toContain(
        'ticket-booking.booking_confirmed',
      );
    });

    it('refuses once the hold has run out', () => {
      const booking = new BookingMother(now).get();

      expect(() => booking.confirm(after(10 * 60 * 1000))).toThrow(
        BookingHoldExpired,
      );
    });

    it('refuses a booking that is not pending', () => {
      const booking = new BookingMother(now).get();
      booking.confirm(now);

      expect(() => booking.confirm(now)).toThrow(InvalidBookingTransition);
    });
  });

  describe('cancel', () => {
    it('refunds in full more than 24 h before the show', () => {
      const booking = new BookingMother(now).showStartsIn(48 * HOUR).get();
      booking.confirm(now);

      booking.cancel(now, 'Plans changed');

      expect(booking.status).toBe(BookingStatus.CANCELLED);
      expect(booking.refund_amount_minor).toBe(65400);
      expect(booking.cancel_reason).toBe('Plans changed');
    });

    it('refunds half between 2 h and 24 h before the show', () => {
      const booking = new BookingMother(now).showStartsIn(5 * HOUR).get();
      booking.confirm(now);

      booking.cancel(now);

      expect(booking.refund_amount_minor).toBe(32700);
    });

    it('refuses a pending booking', () => {
      const booking = new BookingMother(now).get();

      expect(() => booking.cancel(now)).toThrow(InvalidBookingTransition);
    });

    it('refuses once the show has started', () => {
      const booking = new BookingMother(now).showStartsIn(HOUR).get();
      booking.confirm(now);

      expect(() => booking.cancel(after(HOUR))).toThrow(BookingNotCancellable);
    });
  });

  describe('expire / abandon', () => {
    it('expires only after the hold has run out', () => {
      const booking = new BookingMother(now).get();

      expect(() => booking.expire(now)).toThrow(InvalidBookingTransition);

      booking.expire(after(10 * 60 * 1000));
      expect(booking.status).toBe(BookingStatus.EXPIRED);
      expect(messageTypes(booking)).toContain(
        'ticket-booking.booking_hold_released',
      );
    });

    it('abandons a pending hold at any time', () => {
      const booking = new BookingMother(now).get();

      booking.abandon(now);

      expect(booking.status).toBe(BookingStatus.EXPIRED);
      expect(() => booking.abandon(now)).toThrow(InvalidBookingTransition);
    });
  });
});

describe('RefundPolicy', () => {
  const start = new Date(now.getTime() + 100 * HOUR);
  const at = (hours_before: number) =>
    new Date(start.getTime() - hours_before * HOUR);

  it.each([
    [24, 100, 1000],
    [23.9, 50, 500],
    [2, 50, 500],
    [1.9, 0, 0],
  ])('%s h before the show -> %s%%', (hours, percent, amount) => {
    expect(RefundPolicy.quote(1000, start, at(hours))).toEqual({
      percent,
      amount_minor: amount,
    });
  });

  it('rounds the half refund down', () => {
    expect(RefundPolicy.quote(1001, start, at(10)).amount_minor).toBe(500);
  });
});
