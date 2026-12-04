import { Type } from '@mikro-orm/core';
import { ShowSeatStatus } from 'modules/booking-management/src/domain/show-seat/enums/show-seat-status.enum';

export class ShowSeatStatusType extends Type<ShowSeatStatus, number> {
  private readonly enumMapper: Record<ShowSeatStatus, number> = {
    [ShowSeatStatus.AVAILABLE]: 1,
    [ShowSeatStatus.HELD]: 2,
    [ShowSeatStatus.BOOKED]: 3,
    [ShowSeatStatus.WITHDRAWN]: 4,
  };

  convertToDatabaseValue(value: ShowSeatStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): ShowSeatStatus {
    return (Object.keys(this.enumMapper) as ShowSeatStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
