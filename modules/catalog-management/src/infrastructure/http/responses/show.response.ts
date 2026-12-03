import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';

export interface ShowPriceResponse {
  category: SeatCategory;
  amount_minor: number;
  currency: string;
}

export interface ShowResponse {
  uuid: string;
  movie_uuid: string;
  movie_title: string;
  theatre_uuid: string;
  theatre_name: string;
  screen_uuid: string;
  screen_name: string;
  city: string;
  starts_at: Date;
  ends_at: Date;
  status: ShowStatus;
  prices: ShowPriceResponse[];
  created_at: Date;
}
