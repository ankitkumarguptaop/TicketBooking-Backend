import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { ScreenLayoutRecord } from '../../repositories/theatre.read-model';
import { ScreenLayoutResponse } from '../responses/theatre.response';

export class ScreenLayoutTransformer extends Transformer<
  ScreenLayoutRecord,
  ScreenLayoutResponse
> {
  transform(layout: ScreenLayoutRecord): ScreenLayoutResponse {
    return {
      screen_uuid: layout.screen_uuid,
      theatre_uuid: layout.theatre_uuid,
      name: layout.name,
      seat_count: layout.seats.length,
      seats: layout.seats.map((seat) => ({
        uuid: seat.uuid,
        row: seat.row,
        number: seat.number,
        category: seat.category,
        grid_row: seat.grid_row,
        grid_col: seat.grid_col,
      })),
    };
  }
}
