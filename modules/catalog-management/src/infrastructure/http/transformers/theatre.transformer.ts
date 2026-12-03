import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { TheatreRecord } from '../../repositories/theatre.read-model';
import { TheatreResponse } from '../responses/theatre.response';

export class TheatreTransformer extends Transformer<
  TheatreRecord,
  TheatreResponse
> {
  transform(theatre: TheatreRecord): TheatreResponse {
    return {
      uuid: theatre.uuid,
      name: theatre.name,
      city: theatre.city,
      address: theatre.address,
      screens: theatre.screens.map((screen) => ({
        uuid: screen.uuid,
        name: screen.name,
        seat_count: screen.seat_count,
      })),
      created_at: theatre.created_at,
      updated_at: theatre.updated_at,
    };
  }
}
