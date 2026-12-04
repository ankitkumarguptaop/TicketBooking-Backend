import { Command } from 'modules/shared/domain/common/command';
import { BookableShowStatus } from './enums/bookable-show-status.enum';
import { CancelBookingForShowCommand } from './commands/cancel-booking-for-show.command';
import { ShowNotBookable } from '../booking/exceptions/exceptions';

const MESSAGES = Symbol('messages');

export interface BookableShowInterface {
  show_uuid: string;
  screen_uuid: string;
  starts_at: Date;
  ends_at: Date;
  now: Date;
}

/**
 * booking-management's own copy of a show: only what its rules need
 * (can it still be sold, when does it start). Built from catalog's
 * ShowScheduled / ShowCancelled events, so selling seats never asks
 * catalog. uuid is the catalog show's uuid.
 *
 *   on_sale ──cancel──▶ cancelled   (terminal)
 *
 * Because cancelled is terminal, events can arrive in any order: a
 * ShowScheduled that comes after ShowCancelled finds a cancelled show and
 * changes nothing.
 */
export class BookableShow {
  [MESSAGES]: Command[] = [];

  private get messages(): Command[] {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  screen_uuid: string;
  starts_at: Date;
  ends_at: Date;
  status: BookableShowStatus;
  cancelled_at: Date | null;
  cancel_reason: string | null;
  /** Bookings the cancellation had to settle; progress is counted against it. */
  affected_booking_count: number;
  version: number;
  created_at: Date;
  updated_at: Date;

  static onSale(params: BookableShowInterface): BookableShow {
    const show = new BookableShow();
    show.uuid = params.show_uuid;
    show.screen_uuid = params.screen_uuid;
    show.starts_at = params.starts_at;
    show.ends_at = params.ends_at;
    show.status = BookableShowStatus.ON_SALE;
    show.cancelled_at = null;
    show.cancel_reason = null;
    show.affected_booking_count = 0;
    show.created_at = params.now;
    show.updated_at = params.now;
    return show;
  }

  /**
   * Stops sales and asks for every affected booking to be cancelled (one
   * command each). Idempotent: cancelling a cancelled show does nothing,
   * so a redelivered ShowCancelled never fans out twice.
   */
  cancel(now: Date, reason: string | null, booking_uuids: string[]): void {
    if (this.isCancelled()) return;

    this.status = BookableShowStatus.CANCELLED;
    this.cancelled_at = now;
    this.cancel_reason = reason;
    this.affected_booking_count = booking_uuids.length;
    this.updated_at = now;

    booking_uuids.forEach((booking_uuid) =>
      this.messages.push(
        new CancelBookingForShowCommand({
          booking_uuid,
          show_uuid: this.uuid,
          reason,
        }),
      ),
    );
  }

  isCancelled(): boolean {
    return this.status === BookableShowStatus.CANCELLED;
  }

  /** On sale and not started yet. */
  assertBookable(now: Date): void {
    if (this.isCancelled() || now.getTime() >= this.starts_at.getTime()) {
      throw new ShowNotBookable();
    }
  }

  getMessages(): Command[] {
    return this[MESSAGES] || [];
  }
}
