import { Type } from '@mikro-orm/core';
import { BookableShowStatus } from 'modules/booking-management/src/domain/bookable-show/enums/bookable-show-status.enum';

export class BookableShowStatusType extends Type<BookableShowStatus, number> {
  private readonly enumMapper: Record<BookableShowStatus, number> = {
    [BookableShowStatus.ON_SALE]: 1,
    [BookableShowStatus.CANCELLED]: 2,
  };

  convertToDatabaseValue(value: BookableShowStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): BookableShowStatus {
    return (Object.keys(this.enumMapper) as BookableShowStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
