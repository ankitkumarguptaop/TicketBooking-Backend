import { Type } from '@mikro-orm/core';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

export class UserRoleType extends Type<UserRole, number> {
  private readonly enumMapper: Record<UserRole, number> = {
    [UserRole.USER]: 1,
    [UserRole.ADMIN]: 2,
    [UserRole.SUPER_ADMIN]: 3,
  };

  convertToDatabaseValue(value: UserRole): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): UserRole {
    return (Object.keys(this.enumMapper) as UserRole[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
