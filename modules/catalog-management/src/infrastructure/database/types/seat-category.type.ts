import { Type } from '@mikro-orm/core';
import { SeatCategory } from 'modules/catalog-management/src/domain/screen/enums/seat-category.enum';

export class SeatCategoryType extends Type<SeatCategory, number> {
  private readonly enumMapper: Record<SeatCategory, number> = {
    [SeatCategory.REGULAR]: 1,
    [SeatCategory.PREMIUM]: 2,
    [SeatCategory.RECLINER]: 3,
  };

  convertToDatabaseValue(value: SeatCategory): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): SeatCategory {
    return (Object.keys(this.enumMapper) as SeatCategory[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
