import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { RevokeSessionCommand } from './revoke-session.command';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { SessionNotFound } from '../../domain/auth-session/exceptions/exceptions';
import { SessionRevocationReason } from '../../domain/auth-session/enums/session-revocation-reason.enum';

@Injectable()
export class RevokeSessionHandler {
  constructor(
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  /** Someone else's session answers "not found": no hint that the uuid exists. */
  @Transactional()
  async handle(command: RevokeSessionCommand): Promise<void> {
    const session = await this.authSessionRepository.findOne({
      uuid: command.session_uuid,
    });
    if (!session?.belongsTo(command.user_uuid)) throw new SessionNotFound();

    session.revoke(SessionRevocationReason.REVOKED_BY_USER, new Date());

    await this.authSessionRepository.save(session);
    await this.outboxMessageRepository.storeOutboxMessages(
      session.getMessages(),
    );
  }
}
