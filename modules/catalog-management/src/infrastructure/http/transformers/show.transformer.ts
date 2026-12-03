import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { ShowRecord } from '../../repositories/show.read-model';
import { ShowResponse } from '../responses/show.response';

export class ShowTransformer extends Transformer<ShowRecord, ShowResponse> {
  transform(show: ShowRecord): ShowResponse {
    return {
      uuid: show.uuid,
      movie_uuid: show.movie_uuid,
      movie_title: show.movie_title,
      theatre_uuid: show.theatre_uuid,
      theatre_name: show.theatre_name,
      screen_uuid: show.screen_uuid,
      screen_name: show.screen_name,
      city: show.city,
      starts_at: show.starts_at,
      ends_at: show.ends_at,
      status: show.status,
      prices: show.prices.map((price) => ({
        category: price.category,
        amount_minor: price.amount_minor,
        currency: price.currency,
      })),
      created_at: show.created_at,
    };
  }
}
