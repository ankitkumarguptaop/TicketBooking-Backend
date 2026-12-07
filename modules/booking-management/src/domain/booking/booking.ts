import { randomUUID } from 'node:crypto';
import { Collection } from '@mikro-orm/core';
import { Command } from 'modules/shared/domain/common/command';
import { Event } from 'modules/shared/domain/common/event';
import { SocketEvent } from 'modules/shared/domain/common/socket-event';
import { BookingSeat } from '../booking-seat/booking-seat';
import { BookingStatus } from './enums/booking-status.enum';
import { HoldReleaseReason } from './enums/hold-release-reason.enum';
import { CreateBookingInterface, ReceivedPayment } from './interfaces/booking';
import {
  BookingHoldExpired,
  BookingNotCancellable,
  InvalidBookingTransition,
  SeatCountOutOfRange,
  ShowNotBookable,
} from './exceptions/exceptions';
import { SeatsHeldEvent } from './events/seats-held.event';
import { BookingConfirmedEvent } from './events/booking-confirmed.event';
import { BookingCancelledEvent } from './events/booking-cancelled.event';
import { BookingHoldReleasedEvent } from './events/booking-hold-released.event';
import { BookingRefundIncreasedEvent } from './events/booking-refund-increased.event';
import { BookingRejectedEvent } from './events/booking-rejected.event';
import { PaymentRejectionReason } from './enums/payment-rejection-reason.enum';
import { CancellationCause } from './enums/cancellation-cause.enum';
import { SeatsChangedSocketEvent } from './socket-events/seats-changed.socket-event';
import { ConvenienceFeePolicy } from './policies/convenience-fee-policy';
import { RefundPolicy } from './policies/refund-policy';

const MESSAGES = Symbol('messages');
const SOCKET_EVENTS = Symbol('socket_events');

/**
 * A user's purchase of seats for one show.
 *
 *   pending ──confirm──▶ confirmed ──cancel / cancelForShow──▶ cancelled
 *      │
 *      └──expire / abandon / cancelForShow──▶ expired
 *
 * settlePayment() is how payment-management's PaymentSucceeded lands here:
 * it confirms, or rejects the money (BookingRejected -> full refund).
 * A declined card is not a booking state: the user retries until the hold ends.
 */
export class Booking {
  static readonly MAX_SEATS = 10;
  static readonly HOLD_DURATION_MS = 10 * 60 * 1000;

  [MESSAGES]: Array<Command | Event> = [];
  [SOCKET_EVENTS]: Array<SocketEvent> = [];

  private get messages(): Array<Command | Event> {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  private get socketEvents(): Array<SocketEvent> {
    if (!this[SOCKET_EVENTS]) this[SOCKET_EVENTS] = [];
    return this[SOCKET_EVENTS];
  }

  id: number;
  uuid: string;
  user_uuid: string;
  /** Ticket details, copied from catalog-management when the booking was made. */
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
  /** The payment that confirmed this booking (null while unpaid). */
  payment_uuid: string | null;
  seats: Collection<BookingSeat>;
  seat_count: number;
  convenience_fee_minor: number;
  /** Seat prices + convenience fee: what the user pays. */
  total_amount_minor: number;
  currency: string;
  hold_expires_at: Date;
  confirmed_at: Date | null;
  cancelled_at: Date | null;
  cancel_reason: string | null;
  refund_amount_minor: number | null;
  /** Optimistic lock: a hold-expiry run and a payment can't both win. */
  version: number;
  created_at: Date;
  updated_at: Date;

  /** Holds the seats for 10 minutes. The repository makes sure they were free. */
  static create(params: CreateBookingInterface): Booking {
    const { seats, show, now } = params;
    if (seats.length < 1 || seats.length > Booking.MAX_SEATS) {
      throw new SeatCountOutOfRange(Booking.MAX_SEATS);
    }
    if (show.show_starts_at.getTime() <= now.getTime()) {
      throw new ShowNotBookable();
    }

    const subtotal = seats.reduce(
      (sum, seat) => sum + seat.price_amount_minor,
      0,
    );
    const fee = ConvenienceFeePolicy.feeFor(subtotal);

    const booking = new Booking();
    booking.uuid = randomUUID();
    booking.user_uuid = params.user_uuid;
    booking.show_uuid = show.show_uuid;
    booking.show_starts_at = show.show_starts_at;
    booking.movie_uuid = show.movie_uuid;
    booking.movie_title = show.movie_title;
    booking.movie_poster_url = show.movie_poster_url;
    booking.movie_language = show.movie_language;
    booking.movie_certificate = show.movie_certificate;
    booking.theatre_name = show.theatre_name;
    booking.screen_name = show.screen_name;
    booking.status = BookingStatus.PENDING;
    booking.payment_uuid = null;
    booking.seats = new Collection<BookingSeat>(booking);
    seats.forEach((seat) => booking.seats.add(BookingSeat.of(booking, seat)));
    booking.seat_count = seats.length;
    booking.convenience_fee_minor = fee;
    booking.total_amount_minor = subtotal + fee;
    booking.currency = params.currency;
    booking.hold_expires_at = new Date(
      now.getTime() + Booking.HOLD_DURATION_MS,
    );
    booking.confirmed_at = null;
    booking.cancelled_at = null;
    booking.cancel_reason = null;
    booking.refund_amount_minor = null;
    booking.created_at = now;
    booking.updated_at = now;

    booking.messages.push(
      new SeatsHeldEvent({
        booking_uuid: booking.uuid,
        show_uuid: booking.show_uuid,
        show_seat_uuids: seats.map((seat) => seat.show_seat_uuid),
        hold_expires_at: booking.hold_expires_at,
        held_at: now,
      }),
    );
    booking.socketEvents.push(new SeatsChangedSocketEvent(booking));
    return booking;
  }

  /** Payment went through. Only within the hold window. */
  confirm(now: Date): void {
    this.assertStatus(BookingStatus.PENDING, 'confirmed');
    if (this.isHoldOver(now)) throw new BookingHoldExpired();
    this.markConfirmed(now);
  }

  /**
   * The gateway took money for this booking. Never throws: every outcome is
   * either a confirmation or a BookingRejected (the money goes back), so a
   * payment can't be lost or left hanging.
   *
   *   confirmed by this same payment       -> nothing (redelivery)
   *   pending, paid in time, right amount  -> confirmed
   *   pending, paid after the hold         -> hold released, payment rejected
   *   pending, show cancelled              -> hold released, payment rejected
   *   anything else                        -> payment rejected
   *
   * "In time" is judged on paid_at, not on when the event arrived: a user
   * who paid at 9:59 isn't punished because the webhook came at 10:01, as
   * long as the hold wasn't released in between (then the seats may be gone).
   */
  settlePayment(
    payment: ReceivedPayment,
    now: Date,
    show_cancelled: boolean,
  ): void {
    if (
      this.status === BookingStatus.CONFIRMED &&
      this.payment_uuid === payment.payment_uuid
    ) {
      return;
    }
    if (this.status !== BookingStatus.PENDING) {
      return this.rejectPayment(
        payment,
        PaymentRejectionReason.BOOKING_NOT_PENDING,
        now,
      );
    }
    if (
      payment.amount_minor !== this.total_amount_minor ||
      payment.currency !== this.currency
    ) {
      return this.rejectPayment(
        payment,
        PaymentRejectionReason.AMOUNT_MISMATCH,
        now,
      );
    }
    if (show_cancelled) {
      this.release(now, HoldReleaseReason.SHOW_CANCELLED);
      return this.rejectPayment(
        payment,
        PaymentRejectionReason.SHOW_CANCELLED,
        now,
      );
    }
    if (this.isHoldOver(payment.paid_at)) {
      this.release(now, HoldReleaseReason.EXPIRED);
      return this.rejectPayment(
        payment,
        PaymentRejectionReason.HOLD_EXPIRED,
        now,
      );
    }

    this.payment_uuid = payment.payment_uuid;
    this.markConfirmed(now);
  }

  /** By the owner, before the show starts. RefundPolicy decides the amount. */
  cancel(now: Date, reason: string | null = null): void {
    this.assertStatus(BookingStatus.CONFIRMED, 'cancelled');
    if (now.getTime() >= this.show_starts_at.getTime()) {
      throw new BookingNotCancellable();
    }

    const refund = RefundPolicy.quote(
      this.total_amount_minor,
      this.show_starts_at,
      now,
    );
    this.status = BookingStatus.CANCELLED;
    this.cancelled_at = now;
    this.cancel_reason = reason;
    this.refund_amount_minor = refund.amount_minor;
    this.updated_at = now;

    this.messages.push(
      new BookingCancelledEvent({
        booking_uuid: this.uuid,
        user_uuid: this.user_uuid,
        show_uuid: this.show_uuid,
        cause: CancellationCause.USER,
        refund_amount_minor: refund.amount_minor,
        currency: this.currency,
        cancelled_at: now,
      }),
    );
    this.socketEvents.push(new SeatsChangedSocketEvent(this));
  }

  /**
   * The cinema cancelled the show (show-cancellation saga). Unlike cancel():
   * no RefundPolicy and no cutoff, everything paid comes back.
   *
   *   pending    -> expired, hold released, nothing was paid
   *   confirmed  -> cancelled, full refund
   *   cancelled by the owner with a partial refund -> refund topped up to the full amount
   *   anything else (expired, failed, already fully refunded) -> nothing to do
   *
   * Idempotent: applying it twice changes nothing the second time, so a
   * redelivered command can't refund twice.
   */
  cancelForShow(now: Date, reason: string | null): void {
    switch (this.status) {
      case BookingStatus.PENDING:
        this.release(now, HoldReleaseReason.SHOW_CANCELLED);
        return;

      case BookingStatus.CONFIRMED:
        this.status = BookingStatus.CANCELLED;
        this.cancelled_at = now;
        this.cancel_reason = reason;
        this.refund_amount_minor = this.total_amount_minor;
        this.updated_at = now;
        this.messages.push(
          new BookingCancelledEvent({
            booking_uuid: this.uuid,
            user_uuid: this.user_uuid,
            show_uuid: this.show_uuid,
            cause: CancellationCause.SHOW_CANCELLED,
            refund_amount_minor: this.total_amount_minor,
            currency: this.currency,
            cancelled_at: now,
          }),
        );
        return;

      case BookingStatus.CANCELLED: {
        const additional = this.total_amount_minor - this.refundedSoFar();
        if (additional <= 0) return;

        this.refund_amount_minor = this.total_amount_minor;
        this.updated_at = now;
        this.messages.push(
          new BookingRefundIncreasedEvent({
            booking_uuid: this.uuid,
            user_uuid: this.user_uuid,
            show_uuid: this.show_uuid,
            additional_refund_minor: additional,
            total_refund_minor: this.total_amount_minor,
            currency: this.currency,
            increased_at: now,
          }),
        );
        return;
      }

      default:
        return;
    }
  }

  /** The hold ran out without payment. */
  expire(now: Date): void {
    this.assertStatus(BookingStatus.PENDING, 'expired');
    if (!this.isHoldOver(now)) {
      throw new InvalidBookingTransition(this.status, 'expired yet');
    }
    this.release(now, HoldReleaseReason.EXPIRED);
  }

  /** The user started a new booking for the same show, or let the hold go. */
  abandon(now: Date): void {
    this.assertStatus(BookingStatus.PENDING, 'abandoned');
    this.release(now, HoldReleaseReason.ABANDONED);
  }

  isHoldOver(now: Date): boolean {
    return now.getTime() >= this.hold_expires_at.getTime();
  }

  belongsTo(user_uuid: string): boolean {
    return this.user_uuid === user_uuid;
  }

  getMessages(): Array<Command | Event> {
    return this[MESSAGES] || [];
  }

  getSocketEvents(): Array<SocketEvent> {
    return this[SOCKET_EVENTS] || [];
  }

  private refundedSoFar(): number {
    return this.refund_amount_minor ?? 0;
  }

  private markConfirmed(now: Date): void {
    this.status = BookingStatus.CONFIRMED;
    this.confirmed_at = now;
    this.updated_at = now;

    this.messages.push(
      new BookingConfirmedEvent({
        booking_uuid: this.uuid,
        user_uuid: this.user_uuid,
        show_uuid: this.show_uuid,
        total_amount_minor: this.total_amount_minor,
        currency: this.currency,
        confirmed_at: now,
      }),
    );
    this.socketEvents.push(new SeatsChangedSocketEvent(this));
  }

  private rejectPayment(
    payment: ReceivedPayment,
    reason: PaymentRejectionReason,
    now: Date,
  ): void {
    this.messages.push(
      new BookingRejectedEvent({
        booking_uuid: this.uuid,
        payment_uuid: payment.payment_uuid,
        user_uuid: this.user_uuid,
        amount_minor: payment.amount_minor,
        currency: payment.currency,
        reason,
        rejected_at: now,
      }),
    );
  }

  private release(now: Date, reason: HoldReleaseReason): void {
    this.status = BookingStatus.EXPIRED;
    this.updated_at = now;

    this.messages.push(
      new BookingHoldReleasedEvent({
        booking_uuid: this.uuid,
        show_uuid: this.show_uuid,
        reason,
        released_at: now,
      }),
    );
    this.socketEvents.push(new SeatsChangedSocketEvent(this));
  }

  private assertStatus(expected: BookingStatus, action: string): void {
    if (this.status !== expected) {
      throw new InvalidBookingTransition(this.status, action);
    }
  }
}
