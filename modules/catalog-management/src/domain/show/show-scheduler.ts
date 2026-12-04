import { InvalidScheduleRange, ShowOverlaps } from './exceptions/exceptions';
import { ScreenSlot } from './interfaces/show';

/**
 * When a show occupies its screen, and whether that slot is free.
 *
 * A show blocks the screen from starts_at until blocked_until: the movie's
 * runtime plus the cleaning gap. Slots are half-open [start, end), so a
 * show may start exactly when the previous one's cleaning ends, the same
 * rule as the EXCLUDE USING gist constraint (tstzrange '[)') that backs it.
 */
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

export interface PlanInterface {
  /** YYYY-MM-DD, inclusive, in the cinema's local time. */
  from_date: string;
  to_date: string;
  /** HH:mm local: the first show starts then, no show starts after the last. */
  first_show_time: string;
  last_show_time: string;
  runtime_minutes: number;
  /** Shows already on the screen in that range. */
  shows_on_screen: ScreenSlot[];
  now: Date;
}

export const ShowScheduler = {
  CLEANING_GAP_MINUTES: 20,
  /** Every demo cinema is in India (no DST): local time is UTC+05:30. */
  LOCAL_UTC_OFFSET: '+05:30',
  /** Show times are rounded up to the next 5 minutes. */
  START_STEP_MINUTES: 5,
  MAX_PLAN_DAYS: 31,

  /**
   * Auto-scheduling (REQUIREMENTS F6): for each day, the first show starts
   * at first_show_time and each next one as soon as the previous one's
   * cleaning is done; a slot that would overlap an existing show moves to
   * just after it. No show starts after last_show_time, or in the past.
   */
  plan(params: PlanInterface): Date[] {
    const days = ShowScheduler.days(params.from_date, params.to_date);
    if (params.first_show_time > params.last_show_time) {
      throw new InvalidScheduleRange(
        'first_show_time must not be after last_show_time',
      );
    }

    const taken = [...params.shows_on_screen];
    const starts: Date[] = [];
    for (const day of days) {
      let cursor = ShowScheduler.roundUp(
        ShowScheduler.localTime(day, params.first_show_time),
      );
      const last = ShowScheduler.localTime(day, params.last_show_time);

      while (cursor.getTime() <= last.getTime()) {
        if (cursor.getTime() <= params.now.getTime()) {
          cursor = ShowScheduler.roundUp(
            new Date(params.now.getTime() + MINUTE_MS),
          );
          continue;
        }

        const slot = {
          starts_at: cursor,
          blocked_until: ShowScheduler.slotFor(cursor, params.runtime_minutes)
            .blocked_until,
        };
        const conflict = taken.find((other) =>
          ShowScheduler.overlaps(slot, other),
        );
        if (conflict) {
          cursor = ShowScheduler.roundUp(conflict.blocked_until);
          continue;
        }

        starts.push(cursor);
        taken.push(slot);
        cursor = ShowScheduler.roundUp(slot.blocked_until);
      }
    }
    return starts;
  },

  days(from_date: string, to_date: string): string[] {
    const from = new Date(`${from_date}T00:00:00Z`).getTime();
    const to = new Date(`${to_date}T00:00:00Z`).getTime();
    if (Number.isNaN(from) || Number.isNaN(to) || from > to) {
      throw new InvalidScheduleRange('from_date must not be after to_date');
    }
    const count = (to - from) / DAY_MS + 1;
    if (count > ShowScheduler.MAX_PLAN_DAYS) {
      throw new InvalidScheduleRange(
        `At most ${ShowScheduler.MAX_PLAN_DAYS} days at a time`,
      );
    }
    return Array.from({ length: count }, (_, index) =>
      new Date(from + index * DAY_MS).toISOString().slice(0, 10),
    );
  },

  localTime(date: string, time: string): Date {
    return new Date(`${date}T${time}:00${ShowScheduler.LOCAL_UTC_OFFSET}`);
  },

  roundUp(at: Date): Date {
    const step = ShowScheduler.START_STEP_MINUTES * MINUTE_MS;
    return new Date(Math.ceil(at.getTime() / step) * step);
  },

  slotFor(
    starts_at: Date,
    runtime_minutes: number,
  ): { ends_at: Date; blocked_until: Date } {
    const ends_at = new Date(starts_at.getTime() + runtime_minutes * 60_000);
    const blocked_until = new Date(
      ends_at.getTime() + ShowScheduler.CLEANING_GAP_MINUTES * 60_000,
    );
    return { ends_at, blocked_until };
  },

  overlaps(a: ScreenSlot, b: ScreenSlot): boolean {
    return (
      a.starts_at.getTime() < b.blocked_until.getTime() &&
      b.starts_at.getTime() < a.blocked_until.getTime()
    );
  },

  assertFree(slot: ScreenSlot, shows_on_screen: ScreenSlot[]): void {
    if (shows_on_screen.some((other) => ShowScheduler.overlaps(slot, other))) {
      throw new ShowOverlaps();
    }
  },
};
