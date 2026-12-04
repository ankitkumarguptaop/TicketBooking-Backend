import {
  ProblemDocument,
  ProblemDocumentExtension,
} from 'http-problem-details';
import { ErrorMapper } from 'http-problem-details-mapper';
import {
  InvalidMovieTitle,
  MovieHasShows,
  MovieNotFound,
  MovieNotSchedulable,
  MovieRuntimeLocked,
} from 'modules/catalog-management/src/domain/movie/exceptions/exceptions';
import {
  InvalidTheatreDetails,
  TheatreNotFound,
} from 'modules/catalog-management/src/domain/theatre/exceptions/exceptions';
import {
  DuplicateSeatLabel,
  InvalidScreenName,
  ScreenHasShows,
  ScreenLayoutLocked,
  ScreenNameTaken,
  ScreenNotFound,
  SeatPositionTaken,
} from 'modules/catalog-management/src/domain/screen/exceptions/exceptions';
import {
  DuplicateSeatCategoryPrice,
  InvalidScheduleRange,
  MissingSeatCategoryPrice,
  ScreenHasNoSeats,
  ShowAlreadyCancelled,
  ShowNotCancellable,
  ShowNotFound,
  ShowOverlaps,
  ShowStartsInPast,
} from 'modules/catalog-management/src/domain/show/exceptions/exceptions';
import {
  BadRequestMapper,
  ConflictMapper,
  NotFoundMapper,
  UnprocessableEntityMapper,
} from 'modules/shared/infrastructure/http/exceptions/mappers';

export class MovieNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(MovieNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'MOVIE_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class InvalidMovieTitleExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidMovieTitle);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_MOVIE_TITLE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class MovieNotSchedulableExceptionMapper extends ErrorMapper {
  constructor() {
    super(MovieNotSchedulable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'MOVIE_NOT_SCHEDULABLE',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class MovieRuntimeLockedExceptionMapper extends ErrorMapper {
  constructor() {
    super(MovieRuntimeLocked);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'MOVIE_RUNTIME_LOCKED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class MovieHasShowsExceptionMapper extends ErrorMapper {
  constructor() {
    super(MovieHasShows);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'MOVIE_HAS_SHOWS',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class TheatreNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(TheatreNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'THEATRE_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class InvalidTheatreDetailsExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidTheatreDetails);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_THEATRE_DETAILS',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class ScreenNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(ScreenNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SCREEN_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class InvalidScreenNameExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidScreenName);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_SCREEN_NAME',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class ScreenNameTakenExceptionMapper extends ErrorMapper {
  constructor() {
    super(ScreenNameTaken);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SCREEN_NAME_TAKEN',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class DuplicateSeatLabelExceptionMapper extends ErrorMapper {
  constructor() {
    super(DuplicateSeatLabel);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'DUPLICATE_SEAT_LABEL',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class SeatPositionTakenExceptionMapper extends ErrorMapper {
  constructor() {
    super(SeatPositionTaken);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SEAT_POSITION_TAKEN',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class ScreenLayoutLockedExceptionMapper extends ErrorMapper {
  constructor() {
    super(ScreenLayoutLocked);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SCREEN_LAYOUT_LOCKED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class ScreenHasShowsExceptionMapper extends ErrorMapper {
  constructor() {
    super(ScreenHasShows);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SCREEN_HAS_SHOWS',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class ShowNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class ScreenHasNoSeatsExceptionMapper extends ErrorMapper {
  constructor() {
    super(ScreenHasNoSeats);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SCREEN_HAS_NO_SEATS',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class ShowStartsInPastExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowStartsInPast);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_STARTS_IN_PAST',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class MissingSeatCategoryPriceExceptionMapper extends ErrorMapper {
  constructor() {
    super(MissingSeatCategoryPrice);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'MISSING_SEAT_CATEGORY_PRICE',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class DuplicateSeatCategoryPriceExceptionMapper extends ErrorMapper {
  constructor() {
    super(DuplicateSeatCategoryPrice);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'DUPLICATE_SEAT_CATEGORY_PRICE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class ShowOverlapsExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowOverlaps);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_OVERLAPS',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class ShowAlreadyCancelledExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowAlreadyCancelled);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_ALREADY_CANCELLED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class ShowNotCancellableExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowNotCancellable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_NOT_CANCELLABLE',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class InvalidScheduleRangeExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidScheduleRange);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_SCHEDULE_RANGE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}
