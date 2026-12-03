/** A seat of a show as catalog-management describes it (ShowCatalog port). */
export interface ShowSeatSeed {
  seat_uuid: string;
  row: string;
  number: number;
  category: string;
  grid_row: number;
  grid_col: number;
  price_amount_minor: number;
  currency: string;
}
