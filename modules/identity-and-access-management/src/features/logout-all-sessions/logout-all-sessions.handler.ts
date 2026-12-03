import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { LogoutAllSessionsCommand } from './logout-all-sessions.command';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

@Injectable()
export class LogoutAllSessionsHandler {
  constructor(
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  @Transactional()
  async handle(command: LogoutAllSessionsCommand): Promise<number> {
    const now = new Date();
    const sessions = (
      await this.authSessionRepository.findActiveByUserUuid(
        command.user_uuid,
        now,
      )
    ).filter((session) => session.uuid !== command.keep_session_uuid);

    sessions.forEach((session) => session.revoke(command.reason, now));

    await this.authSessionRepository.save(sessions);
    await this.outboxMessageRepository.storeOutboxMessages(
      sessions.flatMap((session) => session.getMessages()),
    );

    return sessions.length;
  }
}
