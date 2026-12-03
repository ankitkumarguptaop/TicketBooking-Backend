import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { BookingStatus } from '../../domain/booking/enums/booking-status.enum';
import { BookingListScope } from '../../domain/booking/enums/booking-list-scope.enum';

export class ListMyBookingsQueryParams {
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;

  /** The "My bookings" tab: upcoming, past or cancelled. Omit for all. */
  @IsOptional()
  @IsEnum(BookingListScope)
  scope?: BookingListScope;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
