import { faker } from '@faker-js/faker';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';
import { PaymentRejectionReason } from 'modules/booking-management/src/domain/booking/enums/payment-rejection-reason.enum';
import { ReceivedPayment } from 'modules/booking-management/src/domain/booking/interfaces/booking';
import { BookingConfirmedEvent } from 'modules/booking-management/src/domain/booking/events/booking-confirmed.event';
import { BookingRejectedEvent } from 'modules/booking-management/src/domain/booking/events/booking-rejected.event';
import { BookingHoldReleasedEvent } from 'modules/booking-management/src/domain/booking/events/booking-hold-released.event';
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
const now = new Date('2026-12-07T10:00:00Z');
const after = (ms: number) => new Date(now.getTime() + ms);

/** A pending booking with its SeatsHeld already drained. */
const pending = (): Booking => {
  const booking = new BookingMother(now).get();
  booking.getMessages().length = 0;
  booking.getSocketEvents().length = 0;
  return booking;
};

const paymentFor = (booking: Booking, paid_at: Date): ReceivedPayment => ({
  payment_uuid: faker.string.uuid(),
  amount_minor: booking.total_amount_minor,
  currency: booking.currency,
  paid_at,
});

const rejection = (booking: Booking): BookingRejectedEvent | undefined =>
  booking
    .getMessages()
    .find(
      (message): message is BookingRejectedEvent =>
        message instanceof BookingRejectedEvent,
    );

describe('Booking.settlePayment', () => {
  it('confirms a booking paid within the hold and remembers the payment', () => {
    const booking = pending();
    const payment = paymentFor(booking, after(5 * MINUTE));

    booking.settlePayment(payment, after(5 * MINUTE), false);

    expect(booking.status).toBe(BookingStatus.CONFIRMED);
    expect(booking.payment_uuid).toBe(payment.payment_uuid);
    expect(booking.getMessages()[0]).toBeInstanceOf(BookingConfirmedEvent);
    expect(rejection(booking)).toBeUndefined();
  });

  it('judges the hold on paid_at: paid at 9:59, heard at 10:01 still confirms', () => {
    const booking = pending();

    booking.settlePayment(
      paymentFor(booking, after(10 * MINUTE - 1000)),
      after(11 * MINUTE),
      false,
    );

    expect(booking.status).toBe(BookingStatus.CONFIRMED);
  });

  it('paid after the hold: releases the seats and rejects the money', () => {
    const booking = pending();
    const payment = paymentFor(booking, after(10 * MINUTE));

    booking.settlePayment(payment, after(10 * MINUTE), false);

    expect(booking.status).toBe(BookingStatus.EXPIRED);
    expect(booking.getMessages()[0]).toBeInstanceOf(BookingHoldReleasedEvent);
    expect(rejection(booking)?.getBody()).toMatchObject({
      booking_uuid: booking.uuid,
      payment_uuid: payment.payment_uuid,
      amount_minor: payment.amount_minor,
      reason: PaymentRejectionReason.HOLD_EXPIRED,
    });
  });

  it('show cancelled before the money arrived: releases and rejects', () => {
    const booking = pending();

    booking.settlePayment(
      paymentFor(booking, after(MINUTE)),
      after(MINUTE),
      true,
    );

    expect(booking.status).toBe(BookingStatus.EXPIRED);
    expect(rejection(booking)?.getBody().reason).toBe(
      PaymentRejectionReason.SHOW_CANCELLED,
    );
  });

  it('rejects money for a booking that already expired', () => {
    const booking = pending();
    booking.expire(after(11 * MINUTE));
    booking.getMessages().length = 0;

    booking.settlePayment(
      paymentFor(booking, after(9 * MINUTE)),
      after(12 * MINUTE),
      false,
    );

    expect(booking.status).toBe(BookingStatus.EXPIRED);
    expect(rejection(booking)?.getBody().reason).toBe(
      PaymentRejectionReason.BOOKING_NOT_PENDING,
    );
  });

  it('rejects a wrong amount and keeps the booking pending', () => {
    const booking = pending();
    const payment = {
      ...paymentFor(booking, after(MINUTE)),
      amount_minor: booking.total_amount_minor - 1,
    };

    booking.settlePayment(payment, after(MINUTE), false);

    expect(booking.status).toBe(BookingStatus.PENDING);
    expect(rejection(booking)?.getBody().reason).toBe(
      PaymentRejectionReason.AMOUNT_MISMATCH,
    );
  });

  it('a redelivery of the confirming payment changes nothing', () => {
    const booking = pending();
    const payment = paymentFor(booking, after(MINUTE));
    booking.settlePayment(payment, after(MINUTE), false);
    booking.getMessages().length = 0;

    booking.settlePayment(payment, after(2 * MINUTE), false);

    expect(booking.status).toBe(BookingStatus.CONFIRMED);
    expect(booking.getMessages()).toHaveLength(0);
  });

  it('a second, different payment for a confirmed booking is rejected: charged once', () => {
    const booking = pending();
    booking.settlePayment(
      paymentFor(booking, after(MINUTE)),
      after(MINUTE),
      false,
    );
    booking.getMessages().length = 0;

    booking.settlePayment(
      paymentFor(booking, after(2 * MINUTE)),
      after(2 * MINUTE),
      false,
    );

    expect(booking.status).toBe(BookingStatus.CONFIRMED);
    expect(rejection(booking)?.getBody().reason).toBe(
      PaymentRejectionReason.BOOKING_NOT_PENDING,
    );
  });
});
