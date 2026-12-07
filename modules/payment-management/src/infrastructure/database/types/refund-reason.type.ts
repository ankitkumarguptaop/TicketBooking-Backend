import { Type } from '@mikro-orm/core';
import { RefundReason } from 'modules/payment-management/src/domain/payment/enums/refund-reason.enum';

export class RefundReasonType extends Type<RefundReason, number> {
  private readonly enumMapper: Record<RefundReason, number> = {
    [RefundReason.BOOKING_CANCELLED]: 1,
    [RefundReason.SHOW_CANCELLED]: 2,
    [RefundReason.REFUND_INCREASED]: 3,
    [RefundReason.LATE_PAYMENT]: 4,
  };

  convertToDatabaseValue(value: RefundReason): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): RefundReason {
    return (Object.keys(this.enumMapper) as RefundReason[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
