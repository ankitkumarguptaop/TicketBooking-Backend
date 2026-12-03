import { Injectable } from '@nestjs/common';
import type {
  ShowCatalog,
  ShowForBooking,
} from 'modules/shared/infrastructure/show-catalog/show-catalog.port';
import { ShowReadModel } from '../repositories/show.read-model';
import { TheatreReadModel } from '../repositories/theatre.read-model';
import { MovieReadModel } from '../repositories/movie.read-model';
import { ShowStatus } from '../../domain/show/enums/show-status.enum';

/**
 * catalog-management's side of the ShowCatalog port: everything
 * booking-management needs to hold seats for one show. Seats of a
 * category with no price for this show are not sellable, so left out.
 */
@Injectable()
export class MikroOrmShowCatalog implements ShowCatalog {
  constructor(
    private readonly showReadModel: ShowReadModel,
    private readonly theatreReadModel: TheatreReadModel,
    private readonly movieReadModel: MovieReadModel,
  ) {}

  async findShowForBooking(show_uuid: string): Promise<ShowForBooking | null> {
    const show = await this.showReadModel.findByUuid(show_uuid);
    if (!show) return null;

    const [layout, movie] = await Promise.all([
      this.theatreReadModel.findScreenLayout(show.screen_uuid),
      this.movieReadModel.findByUuid(show.movie_uuid),
    ]);
    const priceByCategory = new Map(
      show.prices.map((price) => [price.category, price]),
    );

    const seats = (layout?.seats ?? []).flatMap((seat) => {
      const price = priceByCategory.get(seat.category);
      return price
        ? [
            {
              seat_uuid: seat.uuid,
              row: seat.row,
              number: seat.number,
              category: seat.category,
              grid_row: seat.grid_row,
              grid_col: seat.grid_col,
              price_amount_minor: price.amount_minor,
              currency: price.currency,
            },
          ]
        : [];
    });

    return {
      show_uuid: show.uuid,
      starts_at: show.starts_at,
      is_scheduled: show.status === ShowStatus.SCHEDULED,
      movie_uuid: show.movie_uuid,
      movie_title: show.movie_title,
      movie_poster_url: movie?.poster_url ?? null,
      movie_language: movie?.language ?? null,
      movie_certificate: movie?.certificate ?? null,
      theatre_name: show.theatre_name,
      screen_name: show.screen_name,
      seats,
    };
  }
}
