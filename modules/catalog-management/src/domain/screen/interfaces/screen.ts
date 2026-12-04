import { SeatCategory } from '../enums/seat-category.enum';

export interface AddScreenInterface {
  theatre_uuid: string;
  name: string;
  now: Date;
}

/** One seat of a new layout, as the admin draws it. */
export interface SeatSpec {
  row: string;
  number: number;
  category: SeatCategory;
  grid_row: number;
  grid_col: number;
}
