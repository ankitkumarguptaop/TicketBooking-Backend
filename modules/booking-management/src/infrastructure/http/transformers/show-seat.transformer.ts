import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { ShowSeat } from 'modules/booking-management/src/domain/show-seat/show-seat';
import { ShowSeatResponse } from '../responses/seat-map.response';

export class ShowSeatTransformer extends Transformer<
  ShowSeat,
  ShowSeatResponse
> {
  transform(showSeat: ShowSeat): ShowSeatResponse {
    return {
      uuid: showSeat.uuid,
      seat_uuid: showSeat.seat_uuid,
      row: showSeat.row_label,
      number: showSeat.seat_number,
      category: showSeat.category,
      grid_row: showSeat.grid_row,
      grid_col: showSeat.grid_col,
      price_amount_minor: showSeat.price_amount_minor,
      currency: showSeat.currency.trim(),
      status: showSeat.status,
    };
  }
}
