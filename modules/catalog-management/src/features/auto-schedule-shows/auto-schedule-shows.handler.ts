import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { AutoScheduleShowsCommand } from './auto-schedule-shows.command';
import { Show } from '../../domain/show/show';
import { ShowScheduler } from '../../domain/show/show-scheduler';
import { ShowOverlaps } from '../../domain/show/exceptions/exceptions';
import { MovieNotFound } from '../../domain/movie/exceptions/exceptions';
import { ScreenNotFound } from '../../domain/screen/exceptions/exceptions';
import type {
  MovieForScheduling,
  PriceInput,
  ScreenForScheduling,
} from '../../domain/show/interfaces/show';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import {
  ShowReadModel,
  ShowRecord,
} from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { rethrowOverlap } from '../../infrastructure/repositories/show-overlap';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface AutoScheduleResult {
  scheduled: ShowRecord[];
  /** Planned slots someone else took in the meantime. */
  skipped: { starts_at: Date; reason: string }[];
}

/**
 * REQUIREMENTS F6. ShowScheduler.plan() lays out back-to-back slots per day
 * (runtime + cleaning gap), flowing around shows already on the screen.
 * Each show is then scheduled in its OWN transaction (one aggregate per
 * transaction), re-checked against the database, and gets its own
 * ShowScheduled event; a slot taken concurrently is skipped, not fatal.
 */
@Injectable()
export class AutoScheduleShowsHandler {
  constructor(
    private readonly movieRepository: MovieRepository,
    private readonly screenRepository: ScreenRepository,
    private readonly showRepository: ShowRepository,
    private readonly showReadModel: ShowReadModel,
    private readonly outboxMessageRepository: CatalogManagementOutboxMessageRepository,
  ) {}

  async handle(command: AutoScheduleShowsCommand): Promise<AutoScheduleResult> {
    const { payload } = command;
    const now = new Date();

    const movie = await this.movieRepository.findByUuid(payload.movie_uuid);
    if (!movie) throw new MovieNotFound();
    movie.assertSchedulable();

    const screen = await this.screenRepository.findByUuid(payload.screen_uuid);
    if (!screen) throw new ScreenNotFound();

    const from = ShowScheduler.localTime(payload.from_date, '00:00');
    const to = ShowScheduler.localTime(payload.to_date, '23:59');
    const starts = ShowScheduler.plan({
      ...payload,
      runtime_minutes: movie.runtime_minutes!,
      shows_on_screen: await this.showRepository.findSlotsOnScreen(
        screen.uuid,
        new Date(from.getTime() - DAY_MS),
        new Date(to.getTime() + 2 * DAY_MS),
      ),
      now,
    });

    const movieForScheduling: MovieForScheduling = {
      uuid: movie.uuid,
      runtime_minutes: movie.runtime_minutes,
      language: movie.language,
      certificate: movie.certificate,
    };
    const screenForScheduling: ScreenForScheduling = {
      uuid: screen.uuid,
      seats: screen.seats.map((seat) => ({
        seat_uuid: seat.uuid,
        row: seat.row_label,
        number: seat.seat_number,
        category: seat.category,
        grid_row: seat.grid_row,
        grid_col: seat.grid_col,
      })),
    };

    const result: AutoScheduleResult = { scheduled: [], skipped: [] };
    for (const starts_at of starts) {
      try {
        const uuid = await this.scheduleOne(
          movieForScheduling,
          screenForScheduling,
          starts_at,
          payload.prices,
        ).catch(rethrowOverlap);
        result.scheduled.push((await this.showReadModel.findByUuid(uuid))!);
      } catch (error) {
        if (!(error instanceof ShowOverlaps)) throw error;
        result.skipped.push({ starts_at, reason: error.message });
      }
    }
    return result;
  }

  @Transactional()
  private async scheduleOne(
    movie: MovieForScheduling,
    screen: ScreenForScheduling,
    starts_at: Date,
    prices: PriceInput[],
  ): Promise<string> {
    const show = Show.schedule({
      movie,
      screen,
      starts_at,
      prices,
      currency: Show.DEFAULT_CURRENCY,
      shows_on_screen: await this.showRepository.findSlotsOnScreen(
        screen.uuid,
        new Date(starts_at.getTime() - DAY_MS),
        new Date(starts_at.getTime() + DAY_MS),
      ),
      now: new Date(),
    });

    await this.showRepository.save(show);
    await this.outboxMessageRepository.storeOutboxMessages(show.getMessages());
    return show.uuid;
  }
}
