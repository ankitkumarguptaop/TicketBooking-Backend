import {
  BookingHoldExpiredExceptionMapper,
  BookingNotCancellableExceptionMapper,
  ShowCancellationNotFoundExceptionMapper,
  BookingNotFoundExceptionMapper,
  InvalidBookingTransitionExceptionMapper,
  SeatCountOutOfRangeExceptionMapper,
  SeatsUnavailableExceptionMapper,
  ShowNotBookableExceptionMapper,
  UnknownSeatsExceptionMapper,
} from './mapper';
import { BaseMapperRegistryFactory } from 'modules/shared/infrastructure/http/exceptions/mapper-registry-factory';

export class BookingManagementRegistryFactory extends BaseMapperRegistryFactory {
  getMappers() {
    return [
      new BookingNotFoundExceptionMapper(),
      new ShowNotBookableExceptionMapper(),
      new SeatCountOutOfRangeExceptionMapper(),
      new UnknownSeatsExceptionMapper(),
      new SeatsUnavailableExceptionMapper(),
      new InvalidBookingTransitionExceptionMapper(),
      new BookingHoldExpiredExceptionMapper(),
      new BookingNotCancellableExceptionMapper(),
      new ShowCancellationNotFoundExceptionMapper(),
    ];
  }
}
