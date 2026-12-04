import { Type } from '@mikro-orm/core';
import { OutBoxStatus } from '../enums/outbox-status.enum';

export class OutBoxStatusMapper extends Type<OutBoxStatus, number> {
  private readonly enumMapper: Record<OutBoxStatus, number> = {
    [OutBoxStatus.PENDING]: 0,
    [OutBoxStatus.SENT]: 1,
  };

  convertToDatabaseValue(value: OutBoxStatus): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): OutBoxStatus {
    return (Object.keys(this.enumMapper) as OutBoxStatus[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }
}
