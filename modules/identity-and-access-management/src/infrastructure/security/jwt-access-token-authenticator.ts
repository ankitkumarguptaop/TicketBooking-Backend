import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EntityManager } from '@mikro-orm/postgresql';
import { AccessTokenAuthenticator } from 'modules/shared/domain/authentication/access-token-authenticator';
import { AuthenticatedUser } from 'modules/shared/domain/authentication/authenticated-user.interface';
import { AccessTokenClaims } from '../../domain/security/interfaces/access-token-issuer.interface';
import { AuthSession } from '../../domain/auth-session/auth-session';

/**
 * Verifies the access token's signature, issuer, audience and expiry, then
 * checks its session is still active: logout, "log out everywhere" and a
 * revoked admin role take effect at once, not when the token expires.
 * Returns null instead of throwing: the middleware treats that as anonymous.
 */
@Injectable()
export class JwtAccessTokenAuthenticator implements AccessTokenAuthenticator {
  constructor(
    private readonly jwtService: JwtService,
    private readonly em: EntityManager,
  ) {}

  async authenticate(token: string): Promise<AuthenticatedUser | null> {
    let claims: AccessTokenClaims;
    try {
      claims = await this.jwtService.verifyAsync<AccessTokenClaims>(token);
    } catch {
      return null;
    }

    if (!claims.sub || !claims.sid || !claims.role) return null;

    const session = await this.em
      .fork()
      .findOne(AuthSession, { uuid: claims.sid });

    if (!session?.belongsTo(claims.sub) || !session.isActive(new Date())) {
      return null;
    }

    return {
      user_uuid: claims.sub,
      email: claims.email,
      role: claims.role,
      session_uuid: claims.sid,
    };
  }
}
