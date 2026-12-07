import { Type } from '@mikro-orm/core';
import { RefundStatus } from 'modules/payment-management/src/domain/payment/enums/refund-status.enum';

export class RefundStatusType extends Type<RefundStatus, number> {
  private readonly enumMapper: Record<RefundStatus, number> = {
    [RefundStatus.PENDING]: 1,
    [RefundStatus.SUCCEEDED]: 2,
    [RefundStatus.FAILED]: 3,
  };

  convertToDatabaseValue(value: RefundStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): RefundStatus {
    return (Object.keys(this.enumMapper) as RefundStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
