import { Type } from '@mikro-orm/core';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';

export class BookingStatusType extends Type<BookingStatus, number> {
  private readonly enumMapper: Record<BookingStatus, number> = {
    [BookingStatus.PENDING]: 1,
    [BookingStatus.CONFIRMED]: 2,
    [BookingStatus.EXPIRED]: 3,
    [BookingStatus.FAILED]: 4,
    [BookingStatus.CANCELLED]: 5,
  };

  convertToDatabaseValue(value: BookingStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): BookingStatus {
    return (Object.keys(this.enumMapper) as BookingStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
