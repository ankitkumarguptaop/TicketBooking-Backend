import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { LogoutCommand } from './logout.command';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import {
  REFRESH_TOKEN_CODEC,
  type RefreshTokenCodec,
} from '../../domain/security/interfaces/refresh-token-codec.interface';

/** Logout always "succeeds": an unknown or garbage token simply has nothing to end. */
@Injectable()
export class LogoutHandler {
  constructor(
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(REFRESH_TOKEN_CODEC)
    private readonly refreshTokenCodec: RefreshTokenCodec,
  ) {}

  @Transactional()
  async handle(command: LogoutCommand): Promise<void> {
    const presented = this.refreshTokenCodec.parse(command.refresh_token);
    if (!presented) return;

    const session = await this.authSessionRepository.findOne({
      uuid: presented.session_uuid,
    });
    if (!session) return;

    session.logout(presented.hash, new Date());

    await this.authSessionRepository.save(session);
    await this.outboxMessageRepository.storeOutboxMessages(
      session.getMessages(),
    );
  }
}
