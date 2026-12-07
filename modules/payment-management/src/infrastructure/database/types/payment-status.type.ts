import { Type } from '@mikro-orm/core';
import { PaymentStatus } from 'modules/payment-management/src/domain/payment/enums/payment-status.enum';

export class PaymentStatusType extends Type<PaymentStatus, number> {
  private readonly enumMapper: Record<PaymentStatus, number> = {
    [PaymentStatus.CREATED]: 1,
    [PaymentStatus.SUCCEEDED]: 2,
    [PaymentStatus.CANCELLED]: 3,
    [PaymentStatus.PARTIALLY_REFUNDED]: 4,
    [PaymentStatus.REFUNDED]: 5,
  };

  convertToDatabaseValue(value: PaymentStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): PaymentStatus {
    return (Object.keys(this.enumMapper) as PaymentStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
