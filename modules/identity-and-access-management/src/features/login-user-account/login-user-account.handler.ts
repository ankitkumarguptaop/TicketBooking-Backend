import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { randomUUID } from 'node:crypto';
import { LoginUserAccountCommand } from './login-user-account.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { UserAccount } from '../../domain/user-account/user-account';
import { Email } from '../../domain/user-account/value-objects/email';
import { AuthSession } from '../../domain/auth-session/auth-session';
import { SessionLifetime } from '../../domain/auth-session/value-objects/session-lifetime';
import { VerificationChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import {
  EmailNotVerified,
  InvalidCredentials,
} from '../../domain/user-account/exceptions/exceptions';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/security/interfaces/password-hasher.interface';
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

export interface LoginResult {
  user_account: UserAccount;
  tokens: AuthTokens;
}

@Injectable()
export class LoginUserAccountHandler {
  /** Hash of a random password, so an unknown email costs as much as a wrong password. */
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
    @Inject(ACCESS_TOKEN_ISSUER)
    private readonly accessTokenIssuer: AccessTokenIssuer,
    @Inject(REFRESH_TOKEN_CODEC)
    private readonly refreshTokenCodec: RefreshTokenCodec,
    @Inject(SESSION_LIFETIME) private readonly lifetime: SessionLifetime,
  ) {}

  @Transactional()
  async handle(command: LoginUserAccountCommand): Promise<LoginResult> {
    const { email, password } = command.payload;

    const userAccount = await this.userAccountRepository.findOne({
      email: Email.create(email).value,
    });

    if (!userAccount) {
      this.dummyHash ??= this.passwordHasher.hash(randomUUID());
      await this.passwordHasher.verify(await this.dummyHash, password);
      throw new InvalidCredentials();
    }
    if (
      !(await this.passwordHasher.verify(userAccount.password_hash, password))
    ) {
      throw new InvalidCredentials();
    }
    if (!userAccount.isVerified(VerificationChannel.EMAIL)) {
      throw new EmailNotVerified(userAccount.uuid);
    }

    const now = new Date();
    const session_uuid = randomUUID();
    const refresh = this.refreshTokenCodec.generate(session_uuid);
    const session = AuthSession.start({
      uuid: session_uuid,
      user_uuid: userAccount.uuid,
      token_hash: refresh.hash,
      device: command.device,
      lifetime: this.lifetime,
      now,
    });

    await this.authSessionRepository.save(session);

    await this.outboxMessageRepository.storeOutboxMessages(
      session.getMessages(),
    );

    const access = await this.accessTokenIssuer.issue({
      sub: userAccount.uuid,
      email: userAccount.email,
      role: userAccount.role,
      sid: session.uuid,
    });

    return {
      user_account: userAccount,
      tokens: {
        access_token: access.token,
        access_token_expires_at: access.expires_at,
        refresh_token: refresh.token,
        refresh_token_expires_at: session.refreshTokenExpiresAt(),
      },
    };
  }
}
