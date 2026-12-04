import { SeatCategory } from './enums/seat-category.enum';

/** One physical seat of a screen. Part of the Screen aggregate. */
export class Seat {
  id: number;
  uuid: string;
  screen_uuid: string;
  row_label: string;
  seat_number: number;
  category: SeatCategory;
  grid_row: number;
  grid_col: number;

  static of(params: {
    uuid: string;
    screen_uuid: string;
    row_label: string;
    seat_number: number;
    category: SeatCategory;
    grid_row: number;
    grid_col: number;
  }): Seat {
    const seat = new Seat();
    Object.assign(seat, params);
    return seat;
  }

  label(): string {
    return `${this.row_label}${this.seat_number}`;
  }
}
