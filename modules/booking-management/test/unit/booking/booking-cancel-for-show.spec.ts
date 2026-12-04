import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';
import { CancellationCause } from 'modules/booking-management/src/domain/booking/enums/cancellation-cause.enum';
import { HoldReleaseReason } from 'modules/booking-management/src/domain/booking/enums/hold-release-reason.enum';
import { InvalidBookingTransition } from 'modules/booking-management/src/domain/booking/exceptions/exceptions';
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

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const now = new Date('2026-12-04T10:00:00Z');
const after = (ms: number) => new Date(now.getTime() + ms);
const REASON = 'Projector broke';

/** Messages recorded after the given ones (the booking keeps them all). */
const newMessages = (booking: Booking, before: number) =>
  booking.getMessages().slice(before);

const confirmed = (): Booking => {
  const booking = new BookingMother(now).get();
  booking.confirm(after(MINUTE));
  return booking;
};

describe('Booking.cancelForShow (show-cancellation saga)', () => {
  it('releases an unpaid hold: expired, nothing to refund', () => {
    const booking = new BookingMother(now).get();
    const before = booking.getMessages().length;

    booking.cancelForShow(after(2 * MINUTE), REASON);

    expect(booking.status).toBe(BookingStatus.EXPIRED);
    expect(booking.refund_amount_minor).toBeNull();
    const [released] = newMessages(booking, before);
    expect(released.getType()).toBe('ticket-booking.booking_hold_released');
    expect(released.getBody().reason).toBe(HoldReleaseReason.SHOW_CANCELLED);
  });

  it('a released hold can no longer be paid', () => {
    const booking = new BookingMother(now).get();
    booking.cancelForShow(after(2 * MINUTE), REASON);

    expect(() => booking.confirm(after(3 * MINUTE))).toThrow(
      InvalidBookingTransition,
    );
  });

  it('refunds a confirmed booking in full, whatever RefundPolicy would say', () => {
    // 1 hour before the show: RefundPolicy would refund nothing.
    const booking = new BookingMother(now).showStartsIn(2 * HOUR).get();
    booking.confirm(after(MINUTE));
    const before = booking.getMessages().length;

    booking.cancelForShow(after(HOUR), REASON);

    expect(booking.status).toBe(BookingStatus.CANCELLED);
    expect(booking.refund_amount_minor).toBe(booking.total_amount_minor);
    expect(booking.cancel_reason).toBe(REASON);
    expect(booking.cancelled_at).toEqual(after(HOUR));
    const [cancelled] = newMessages(booking, before);
    expect(cancelled.getType()).toBe('ticket-booking.booking_cancelled');
    expect(cancelled.getBody()).toMatchObject({
      cause: CancellationCause.SHOW_CANCELLED,
      refund_amount_minor: booking.total_amount_minor,
      show_uuid: booking.show_uuid,
      currency: 'INR',
    });
  });

  it('tops up an owner cancellation that was refunded only in part', () => {
    // 10 hours before the show: the owner got 50 %.
    const booking = new BookingMother(now).showStartsIn(10 * HOUR).get();
    booking.confirm(after(MINUTE));
    booking.cancel(after(2 * MINUTE));
    const half = booking.refund_amount_minor!;
    expect(half).toBe(Math.floor(booking.total_amount_minor / 2));
    const before = booking.getMessages().length;

    booking.cancelForShow(after(HOUR), REASON);

    expect(booking.status).toBe(BookingStatus.CANCELLED);
    expect(booking.refund_amount_minor).toBe(booking.total_amount_minor);
    const [increased] = newMessages(booking, before);
    expect(increased.getType()).toBe('ticket-booking.booking_refund_increased');
    expect(increased.getBody()).toMatchObject({
      additional_refund_minor: booking.total_amount_minor - half,
      total_refund_minor: booking.total_amount_minor,
    });
  });

  it('is idempotent: a second call refunds nothing more', () => {
    const booking = confirmed();
    booking.cancelForShow(after(HOUR), REASON);
    const before = booking.getMessages().length;

    booking.cancelForShow(after(2 * HOUR), REASON);

    expect(booking.refund_amount_minor).toBe(booking.total_amount_minor);
    expect(newMessages(booking, before)).toEqual([]);
  });

  it('leaves an owner cancellation that was already refunded in full alone', () => {
    const booking = new BookingMother(now).showStartsIn(48 * HOUR).get();
    booking.confirm(after(MINUTE));
    booking.cancel(after(2 * MINUTE));
    expect(booking.refund_amount_minor).toBe(booking.total_amount_minor);
    const before = booking.getMessages().length;

    booking.cancelForShow(after(HOUR), REASON);

    expect(newMessages(booking, before)).toEqual([]);
  });

  it('does nothing to an expired hold', () => {
    const booking = new BookingMother(now).get();
    booking.expire(after(11 * MINUTE));
    const before = booking.getMessages().length;

    booking.cancelForShow(after(HOUR), REASON);

    expect(booking.status).toBe(BookingStatus.EXPIRED);
    expect(newMessages(booking, before)).toEqual([]);
  });

  it('marks an owner cancellation with cause user', () => {
    const booking = confirmed();
    const before = booking.getMessages().length;

    booking.cancel(after(HOUR));

    const [cancelled] = newMessages(booking, before);
    expect(cancelled.getBody().cause).toBe(CancellationCause.USER);
  });
});
