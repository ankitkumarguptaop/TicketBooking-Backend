import { randomUUID } from 'node:crypto';
import { Event } from 'modules/shared/domain/common/event';
import { SeatCategory } from '../screen/enums/seat-category.enum';
import { ShowStatus } from './enums/show-status.enum';
import { ShowPrice } from './show-price';
import { ShowScheduler } from './show-scheduler';
import { ScheduleShowInterface } from './interfaces/show';
import {
  DuplicateSeatCategoryPrice,
  MissingSeatCategoryPrice,
  ScreenHasNoSeats,
  ShowAlreadyCancelled,
  ShowNotCancellable,
  ShowStartsInPast,
} from './exceptions/exceptions';
import { ShowScheduledEvent } from './events/show-scheduled.event';
import { ShowCancelledEvent } from './events/show-cancelled.event';
import { MovieNotSchedulable } from '../movie/exceptions/exceptions';
import { MovieForScheduling } from './interfaces/show';

const MESSAGES = Symbol('messages');

/**
 * One screening of a movie on a screen.
 *
 *   scheduled ──cancel──▶ cancelled   (terminal: a cancelled show never comes back)
 *
 * The screen is blocked from starts_at until blocked_until (runtime +
 * cleaning gap); ShowScheduler checks that slot is free.
 */
export class Show {
  static readonly DEFAULT_CURRENCY = 'INR';

  [MESSAGES]: Event[] = [];

  private get messages(): Event[] {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  movie_uuid: string;
  screen_uuid: string;
  starts_at: Date;
  ends_at: Date;
  blocked_until: Date;
  status: ShowStatus;
  cancelled_at: Date | null;
  cancel_reason: string | null;
  /** Stored in show_price; filled by ShowRepository, not by the ORM. */
  prices: ShowPrice[] = [];
  /** Optimistic lock: two admins can't cancel/change the same show at once. */
  version: number;
  created_at: Date;
  updated_at: Date;

  static schedule(params: ScheduleShowInterface): Show {
    const { movie, screen, starts_at, prices, currency, now } = params;

    const runtime_minutes = Show.assertSchedulable(movie);
    if (!screen.seats.length) throw new ScreenHasNoSeats();
    if (starts_at.getTime() <= now.getTime()) throw new ShowStartsInPast();
    Show.assertEveryCategoryPriced(
      screen.seats.map((seat) => seat.category),
      prices.map((price) => price.category),
    );

    const { ends_at, blocked_until } = ShowScheduler.slotFor(
      starts_at,
      runtime_minutes,
    );
    ShowScheduler.assertFree(
      { starts_at, blocked_until },
      params.shows_on_screen,
    );

    const show = new Show();
    show.uuid = randomUUID();
    show.movie_uuid = movie.uuid;
    show.screen_uuid = screen.uuid;
    show.starts_at = starts_at;
    show.ends_at = ends_at;
    show.blocked_until = blocked_until;
    show.status = ShowStatus.SCHEDULED;
    show.cancelled_at = null;
    show.cancel_reason = null;
    show.prices = prices.map((price) =>
      ShowPrice.of(show.uuid, price.category, price.amount_minor, currency),
    );
    show.created_at = now;
    show.updated_at = now;

    show.messages.push(
      new ShowScheduledEvent({
        show_uuid: show.uuid,
        movie_uuid: show.movie_uuid,
        screen_uuid: show.screen_uuid,
        starts_at: show.starts_at,
        ends_at: show.ends_at,
        currency,
        prices,
        seats: screen.seats,
        scheduled_at: now,
      }),
    );
    return show;
  }

  /** By an admin, before the show starts. Booking refunds everyone (saga). */
  cancel(now: Date, reason: string | null = null): void {
    if (this.status === ShowStatus.CANCELLED) throw new ShowAlreadyCancelled();
    if (this.hasStarted(now)) throw new ShowNotCancellable();

    this.status = ShowStatus.CANCELLED;
    this.cancelled_at = now;
    this.cancel_reason = reason;
    this.updated_at = now;

    this.messages.push(
      new ShowCancelledEvent({
        show_uuid: this.uuid,
        screen_uuid: this.screen_uuid,
        starts_at: this.starts_at,
        ends_at: this.ends_at,
        reason,
        cancelled_at: now,
      }),
    );
  }

  hasStarted(now: Date): boolean {
    return now.getTime() >= this.starts_at.getTime();
  }

  getMessages(): Event[] {
    return this[MESSAGES] || [];
  }

  /** REQUIREMENTS F2: runtime, language and certificate must be known. */
  private static assertSchedulable(movie: MovieForScheduling): number {
    const missing = [
      movie.runtime_minutes ? null : 'runtime',
      movie.language ? null : 'language',
      movie.certificate ? null : 'certificate',
    ].filter((field): field is string => field !== null);
    if (missing.length) throw new MovieNotSchedulable(missing);
    return movie.runtime_minutes!;
  }

  private static assertEveryCategoryPriced(
    layout_categories: SeatCategory[],
    priced_categories: SeatCategory[],
  ): void {
    const seen = new Set<SeatCategory>();
    for (const category of priced_categories) {
      if (seen.has(category)) throw new DuplicateSeatCategoryPrice(category);
      seen.add(category);
    }

    const missing = [...new Set(layout_categories)].filter(
      (category) => !seen.has(category),
    );
    if (missing.length) throw new MissingSeatCategoryPrice(missing);
  }
}
