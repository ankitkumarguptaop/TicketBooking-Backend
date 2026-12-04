import { ErrorMapper } from 'http-problem-details-mapper';
import { BaseMapperRegistryFactory } from 'modules/shared/infrastructure/http/exceptions/mapper-registry-factory';
import {
  MovieNotFoundExceptionMapper,
  InvalidMovieTitleExceptionMapper,
  MovieNotSchedulableExceptionMapper,
  MovieRuntimeLockedExceptionMapper,
  MovieHasShowsExceptionMapper,
  TheatreNotFoundExceptionMapper,
  InvalidTheatreDetailsExceptionMapper,
  ScreenNotFoundExceptionMapper,
  InvalidScreenNameExceptionMapper,
  ScreenNameTakenExceptionMapper,
  DuplicateSeatLabelExceptionMapper,
  SeatPositionTakenExceptionMapper,
  ScreenLayoutLockedExceptionMapper,
  ScreenHasShowsExceptionMapper,
  ShowNotFoundExceptionMapper,
  ScreenHasNoSeatsExceptionMapper,
  ShowStartsInPastExceptionMapper,
  MissingSeatCategoryPriceExceptionMapper,
  DuplicateSeatCategoryPriceExceptionMapper,
  ShowOverlapsExceptionMapper,
  ShowAlreadyCancelledExceptionMapper,
  ShowNotCancellableExceptionMapper,
  InvalidScheduleRangeExceptionMapper,
} from './mapper';

/** One mapper per catalog domain exception. Read-side not-found uses Nest's NotFoundException. */
export class CatalogManagementRegistryFactory extends BaseMapperRegistryFactory {
  getMappers(): ErrorMapper[] {
    return [
      new MovieNotFoundExceptionMapper(),
      new InvalidMovieTitleExceptionMapper(),
      new MovieNotSchedulableExceptionMapper(),
      new MovieRuntimeLockedExceptionMapper(),
      new MovieHasShowsExceptionMapper(),
      new TheatreNotFoundExceptionMapper(),
      new InvalidTheatreDetailsExceptionMapper(),
      new ScreenNotFoundExceptionMapper(),
      new InvalidScreenNameExceptionMapper(),
      new ScreenNameTakenExceptionMapper(),
      new DuplicateSeatLabelExceptionMapper(),
      new SeatPositionTakenExceptionMapper(),
      new ScreenLayoutLockedExceptionMapper(),
      new ScreenHasShowsExceptionMapper(),
      new ShowNotFoundExceptionMapper(),
      new ScreenHasNoSeatsExceptionMapper(),
      new ShowStartsInPastExceptionMapper(),
      new MissingSeatCategoryPriceExceptionMapper(),
      new DuplicateSeatCategoryPriceExceptionMapper(),
      new ShowOverlapsExceptionMapper(),
      new ShowAlreadyCancelledExceptionMapper(),
      new ShowNotCancellableExceptionMapper(),
      new InvalidScheduleRangeExceptionMapper(),
    ];
  }
}
