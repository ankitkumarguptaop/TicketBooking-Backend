import {
  ProblemDocument,
  ProblemDocumentExtension,
} from 'http-problem-details';
import { ErrorMapper } from 'http-problem-details-mapper';
import {
  BookingHoldExpired,
  BookingNotCancellable,
  BookingNotFound,
  InvalidBookingTransition,
  SeatCountOutOfRange,
  SeatsUnavailable,
  ShowCancellationNotFound,
  ShowNotBookable,
  UnknownSeats,
} from 'modules/booking-management/src/domain/booking/exceptions/exceptions';
import {
  BadRequestMapper,
  ConflictMapper,
  NotFoundMapper,
  UnprocessableEntityMapper,
} from 'modules/shared/infrastructure/http/exceptions/mappers';

export class BookingNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(BookingNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'BOOKING_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class ShowNotBookableExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowNotBookable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_NOT_BOOKABLE',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class SeatCountOutOfRangeExceptionMapper extends ErrorMapper {
  constructor() {
    super(SeatCountOutOfRange);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SEAT_COUNT_OUT_OF_RANGE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class UnknownSeatsExceptionMapper extends ErrorMapper {
  constructor() {
    super(UnknownSeats);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'UNKNOWN_SEATS',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class SeatsUnavailableExceptionMapper extends ErrorMapper {
  constructor() {
    super(SeatsUnavailable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SEATS_UNAVAILABLE',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class InvalidBookingTransitionExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidBookingTransition);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_BOOKING_TRANSITION',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class BookingHoldExpiredExceptionMapper extends ErrorMapper {
  constructor() {
    super(BookingHoldExpired);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'BOOKING_HOLD_EXPIRED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class BookingNotCancellableExceptionMapper extends ErrorMapper {
  constructor() {
    super(BookingNotCancellable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'BOOKING_NOT_CANCELLABLE',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class ShowCancellationNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(ShowCancellationNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SHOW_CANCELLATION_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}
