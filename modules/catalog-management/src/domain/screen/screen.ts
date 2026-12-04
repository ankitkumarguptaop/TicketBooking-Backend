import { randomUUID } from 'node:crypto';
import { Event } from 'modules/shared/domain/common/event';
import { Seat } from './seat';
import { AddScreenInterface, SeatSpec } from './interfaces/screen';
import {
  DuplicateSeatLabel,
  InvalidScreenName,
  ScreenHasShows,
  ScreenLayoutLocked,
  SeatPositionTaken,
} from './exceptions/exceptions';
import { ScreenLayoutChangedEvent } from './events/screen-layout-changed.event';

const MESSAGES = Symbol('messages');

/**
 * An auditorium of a theatre, and the seat layout it owns. Shows snapshot
 * the layout when they are scheduled, so it is locked while upcoming
 * shows exist.
 */
export class Screen {
  [MESSAGES]: Event[] = [];

  private get messages(): Event[] {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  theatre_uuid: string;
  name: string;
  /** Rows of seat, loaded and saved by ScreenRepository. */
  seats: Seat[] = [];
  version: number;
  created_at: Date;
  updated_at: Date;

  static add(params: AddScreenInterface): Screen {
    const name = params.name.trim();
    if (!name) throw new InvalidScreenName();

    const screen = new Screen();
    screen.uuid = randomUUID();
    screen.theatre_uuid = params.theatre_uuid;
    screen.name = name;
    screen.seats = [];
    screen.created_at = params.now;
    screen.updated_at = params.now;
    return screen;
  }

  /**
   * Replaces the whole layout. A seat that keeps its label (row + number)
   * keeps its uuid, so past bookings still point at the same seat.
   */
  setLayout(specs: SeatSpec[], now: Date, has_upcoming_shows: boolean): void {
    if (has_upcoming_shows) throw new ScreenLayoutLocked();
    Screen.assertUnique(specs);

    const uuidByLabel = new Map(
      this.seats.map((seat) => [seat.label(), seat.uuid]),
    );
    this.seats = specs.map((spec) => {
      const row_label = spec.row.trim().toUpperCase();
      return Seat.of({
        uuid: uuidByLabel.get(`${row_label}${spec.number}`) ?? randomUUID(),
        screen_uuid: this.uuid,
        row_label,
        seat_number: spec.number,
        category: spec.category,
        grid_row: spec.grid_row,
        grid_col: spec.grid_col,
      });
    });
    this.updated_at = now;

    this.messages.push(
      new ScreenLayoutChangedEvent({
        screen_uuid: this.uuid,
        theatre_uuid: this.theatre_uuid,
        seat_count: this.seats.length,
        changed_at: now,
      }),
    );
  }

  /** Booking history points at the screen: one that was ever used stays. */
  assertDeletable(has_shows: boolean): void {
    if (has_shows) throw new ScreenHasShows();
  }

  getMessages(): Event[] {
    return this[MESSAGES] || [];
  }

  private static assertUnique(specs: SeatSpec[]): void {
    const labels = new Set<string>();
    const positions = new Set<string>();
    for (const spec of specs) {
      const label = `${spec.row.trim().toUpperCase()}${spec.number}`;
      if (labels.has(label)) throw new DuplicateSeatLabel(label);
      labels.add(label);

      const position = `${spec.grid_row}:${spec.grid_col}`;
      if (positions.has(position)) {
        throw new SeatPositionTaken(spec.grid_row, spec.grid_col);
      }
      positions.add(position);
    }
  }
}
