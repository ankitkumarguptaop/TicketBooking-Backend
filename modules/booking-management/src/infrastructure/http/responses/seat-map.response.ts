import { ShowSeatStatus } from 'modules/booking-management/src/domain/show-seat/enums/show-seat-status.enum';

export interface ShowSeatResponse {
  uuid: string;
  seat_uuid: string;
  row: string;
  number: number;
  category: string;
  grid_row: number;
  grid_col: number;
  price_amount_minor: number;
  currency: string;
  status: ShowSeatStatus;
}
