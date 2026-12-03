import { Inject, Injectable } from '@nestjs/common';
import { OptimisticLockError, Transactional } from '@mikro-orm/core';
import { EntityManager } from '@mikro-orm/postgresql';
import { RefreshSessionCommand } from './refresh-session.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { AuthSession } from '../../domain/auth-session/auth-session';
import { SessionLifetime } from '../../domain/auth-session/value-objects/session-lifetime';
import { SessionRevocationReason } from '../../domain/auth-session/enums/session-revocation-reason.enum';
import {
  InvalidRefreshToken,
  RefreshTokenReuseDetected,
} from '../../domain/auth-session/exceptions/exceptions';
import {
  ACCESS_TOKEN_ISSUER,
  type AccessTokenIssuer,
} from '../../domain/security/interfaces/access-token-issuer.interface';
import {
  REFRESH_TOKEN_CODEC,
  type RefreshTokenCodec,
} from '../../domain/security/interfaces/refresh-token-codec.interface';
import { AuthTokens } from '../../domain/security/interfaces/auth-tokens.interface';
import { SESSION_LIFETIME } from '../../infrastructure/security/session-lifetime.provider';

/**
 * Rotates the refresh token. Not one transaction: a detected reuse must be
 * saved (session revoked) and THEN reported as an error, so each save is
 * its own small transaction (persist()).
 */
@Injectable()
export class RefreshSessionHandler {
  constructor(
    private readonly em: EntityManager,
    private readonly userAccountRepository: UserAccountRepository,
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(ACCESS_TOKEN_ISSUER)
    private readonly accessTokenIssuer: AccessTokenIssuer,
    @Inject(REFRESH_TOKEN_CODEC)
    private readonly refreshTokenCodec: RefreshTokenCodec,
    @Inject(SESSION_LIFETIME) private readonly lifetime: SessionLifetime,
  ) {}

  async handle(command: RefreshSessionCommand): Promise<AuthTokens> {
    const presented = this.refreshTokenCodec.parse(command.refresh_token);
    if (!presented) throw new InvalidRefreshToken();

    const session = await this.authSessionRepository.findOne({
      uuid: presented.session_uuid,
    });
    if (!session) throw new InvalidRefreshToken();

    const now = new Date();

    const userAccount = await this.userAccountRepository.findOne({
      uuid: session.user_uuid,
    });
    if (!userAccount) {
      session.revoke(SessionRevocationReason.USER_GONE, now);
      await this.persist(session);
      throw new InvalidRefreshToken();
    }

    const next = this.refreshTokenCodec.generate(session.uuid);
    try {
      session.rotate({
        presented_token_hash: presented.hash,
        next_token_hash: next.hash,
        lifetime: this.lifetime,
        now,
      });
    } catch (error) {
      // rotate() already revoked the session; make that stick.
      if (error instanceof RefreshTokenReuseDetected)
        await this.persist(session);
      throw error;
    }

    try {
      await this.persist(session);
    } catch (error) {
      // Two requests rotated the same token at once: one of them is a copy.
      if (error instanceof OptimisticLockError) {
        await this.revokeAfterRace(session.uuid, now);
        throw new RefreshTokenReuseDetected();
      }
      throw error;
    }

    const access = await this.accessTokenIssuer.issue({
      sub: userAccount.uuid,
      email: userAccount.email,
      role: userAccount.role,
      sid: session.uuid,
    });

    return {
      access_token: access.token,
      access_token_expires_at: access.expires_at,
      refresh_token: next.token,
      refresh_token_expires_at: session.refreshTokenExpiresAt(),
    };
  }

  @Transactional()
  private async persist(session: AuthSession): Promise<void> {
    await this.authSessionRepository.save(session);
    await this.outboxMessageRepository.storeOutboxMessages(
      session.getMessages(),
    );
  }

  private async revokeAfterRace(session_uuid: string, now: Date) {
    this.em.clear();
    const fresh = await this.authSessionRepository.findOne({
      uuid: session_uuid,
    });
    if (!fresh) return;
    fresh.markCompromised(now);
    await this.persist(fresh);
  }
}
