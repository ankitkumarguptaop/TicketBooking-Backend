import { Type } from '@mikro-orm/core';
import { AdminAccessRequestStatus } from 'modules/identity-and-access-management/src/domain/admin-access-request/enums/admin-access-request-status.enum';

export class AdminAccessRequestStatusType extends Type<
  AdminAccessRequestStatus,
  number
> {
  private readonly enumMapper: Record<AdminAccessRequestStatus, number> = {
    [AdminAccessRequestStatus.PENDING]: 1,
    [AdminAccessRequestStatus.APPROVED]: 2,
    [AdminAccessRequestStatus.REJECTED]: 3,
    [AdminAccessRequestStatus.CANCELLED]: 4,
  };

  convertToDatabaseValue(value: AdminAccessRequestStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): AdminAccessRequestStatus {
    return (Object.keys(this.enumMapper) as AdminAccessRequestStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
