import { Type } from '@mikro-orm/core';
import { ShowStatus } from 'modules/catalog-management/src/domain/show/enums/show-status.enum';

export class ShowStatusType extends Type<ShowStatus, number> {
  private readonly enumMapper: Record<ShowStatus, number> = {
    [ShowStatus.SCHEDULED]: 1,
    [ShowStatus.CANCELLED]: 2,
  };

  convertToDatabaseValue(value: ShowStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): ShowStatus {
    return (Object.keys(this.enumMapper) as ShowStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
