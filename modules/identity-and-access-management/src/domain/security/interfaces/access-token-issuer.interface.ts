import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

export const ACCESS_TOKEN_ISSUER = Symbol('ACCESS_TOKEN_ISSUER');

export interface AccessTokenClaims {
  sub: string;
  email: string;
  role: UserRole;
  sid: string;
}

export interface IssuedAccessToken {
  token: string;
  expires_at: Date;
}

export interface AccessTokenIssuer {
  issue(claims: AccessTokenClaims): Promise<IssuedAccessToken>;
}
