import { BookingStatus } from '../enums/booking-status.enum';

export class BookingNotFound extends Error {
  constructor() {
    super('Booking not found');
    this.name = 'BookingNotFound';
  }
}

export class ShowNotBookable extends Error {
  constructor() {
    super("This show can't be booked (not found, cancelled or started)");
    this.name = 'ShowNotBookable';
  }
}

export class SeatCountOutOfRange extends Error {
  constructor(max: number) {
    super(`A booking has between 1 and ${max} seats`);
    this.name = 'SeatCountOutOfRange';
  }
}

export class UnknownSeats extends Error {
  constructor() {
    super('Some of the chosen seats are not part of this show');
    this.name = 'UnknownSeats';
  }
}

/** Someone else got there first. The client should refresh the seat map. */
export class SeatsUnavailable extends Error {
  constructor() {
    super('Some of the chosen seats were just taken. Please pick again.');
    this.name = 'SeatsUnavailable';
  }
}

export class InvalidBookingTransition extends Error {
  constructor(from: BookingStatus, action: string) {
    super(`A ${from} booking can't be ${action}`);
    this.name = 'InvalidBookingTransition';
  }
}

export class BookingHoldExpired extends Error {
  constructor() {
    super('Your seat hold has expired. Please pick your seats again.');
    this.name = 'BookingHoldExpired';
  }
}

export class BookingNotCancellable extends Error {
  constructor() {
    super('This booking can no longer be cancelled: the show has started');
    this.name = 'BookingNotCancellable';
  }
}

/** No cancellation recorded for this show (unknown to booking, or still on sale). */
export class ShowCancellationNotFound extends Error {
  constructor() {
    super('This show has no cancellation');
    this.name = 'ShowCancellationNotFound';
  }
}
