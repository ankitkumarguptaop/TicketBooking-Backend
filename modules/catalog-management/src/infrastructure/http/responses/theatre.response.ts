import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';

export interface ScreenSummaryResponse {
  uuid: string;
  name: string;
  seat_count: number;
}

export interface TheatreResponse {
  uuid: string;
  name: string;
  city: string;
  address: string;
  screens: ScreenSummaryResponse[];
  created_at: Date;
  updated_at: Date;
}

export interface SeatResponse {
  uuid: string;
  row: string;
  number: number;
  category: SeatCategory;
  grid_row: number;
  grid_col: number;
}

export interface ScreenLayoutResponse {
  screen_uuid: string;
  theatre_uuid: string;
  name: string;
  seat_count: number;
  seats: SeatResponse[];
}
