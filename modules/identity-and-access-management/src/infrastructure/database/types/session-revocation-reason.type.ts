import { Type } from '@mikro-orm/core';
import { SessionRevocationReason } from 'modules/identity-and-access-management/src/domain/auth-session/enums/session-revocation-reason.enum';

export class SessionRevocationReasonType extends Type<
  SessionRevocationReason,
  number
> {
  private readonly enumMapper: Record<SessionRevocationReason, number> = {
    [SessionRevocationReason.LOGOUT]: 1,
    [SessionRevocationReason.LOGOUT_ALL]: 2,
    [SessionRevocationReason.REVOKED_BY_USER]: 3,
    [SessionRevocationReason.REUSE_DETECTED]: 4,
    [SessionRevocationReason.PASSWORD_RESET]: 5,
    [SessionRevocationReason.USER_GONE]: 6,
    [SessionRevocationReason.ROLE_CHANGED]: 7,
  };

  convertToDatabaseValue(value: SessionRevocationReason): number {
    return this.enumMapper[value];
  }

  convertToJSValue(value: number): SessionRevocationReason {
    return (Object.keys(this.enumMapper) as SessionRevocationReason[]).find(
      (member) => this.enumMapper[member] === value,
    )!;
  }

  getColumnType(): string {
    return 'smallint';
  }
}
