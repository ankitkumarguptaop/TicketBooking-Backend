import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { ScheduleShowCommand } from './schedule-show.command';
import { Show } from '../../domain/show/show';
import { MovieNotFound } from '../../domain/movie/exceptions/exceptions';
import { ScreenNotFound } from '../../domain/screen/exceptions/exceptions';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import {
  ShowReadModel,
  ShowRecord,
} from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { rethrowOverlap } from '../../infrastructure/repositories/show-overlap';

/** No movie runs longer than a day: shows outside this window can't overlap. */
const NEIGHBOUR_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * An admin puts a movie on a screen at a time. Show.schedule() checks the
 * rules (runtime known, every seat category priced, slot free incl. the
 * cleaning gap) and records ShowScheduled with the seat snapshot, which
 * booking-management consumes to put the seats on sale.
 */
@Injectable()
export class ScheduleShowHandler {
  constructor(
    private readonly showRepository: ShowRepository,
    private readonly movieReadModel: MovieReadModel,
    private readonly theatreReadModel: TheatreReadModel,
    private readonly showReadModel: ShowReadModel,
    private readonly outboxMessageRepository: CatalogManagementOutboxMessageRepository,
  ) {}

  async handle(command: ScheduleShowCommand): Promise<ShowRecord> {
    const show_uuid = await this.schedule(command).catch(rethrowOverlap);

    return (await this.showReadModel.findByUuid(show_uuid))!;
  }

  @Transactional()
  private async schedule(command: ScheduleShowCommand): Promise<string> {
    const { payload } = command;
    const now = new Date();
    const starts_at = new Date(payload.starts_at);

    const movie = await this.movieReadModel.findByUuid(payload.movie_uuid);
    if (!movie) throw new MovieNotFound();

    const layout = await this.theatreReadModel.findScreenLayout(
      payload.screen_uuid,
    );
    if (!layout) throw new ScreenNotFound();

    const shows_on_screen = await this.showRepository.findSlotsOnScreen(
      layout.screen_uuid,
      new Date(starts_at.getTime() - NEIGHBOUR_WINDOW_MS),
      new Date(starts_at.getTime() + NEIGHBOUR_WINDOW_MS),
    );

    const show = Show.schedule({
      movie: {
        uuid: movie.uuid,
        runtime_minutes: movie.runtime_minutes,
        language: movie.language,
        certificate: movie.certificate,
      },
      screen: {
        uuid: layout.screen_uuid,
        seats: layout.seats.map((seat) => ({
          seat_uuid: seat.uuid,
          row: seat.row,
          number: seat.number,
          category: seat.category,
          grid_row: seat.grid_row,
          grid_col: seat.grid_col,
        })),
      },
      starts_at,
      prices: payload.prices,
      currency: Show.DEFAULT_CURRENCY,
      shows_on_screen,
      now,
    });

    await this.showRepository.save(show);
    await this.outboxMessageRepository.storeOutboxMessages(show.getMessages());

    return show.uuid;
  }
}
