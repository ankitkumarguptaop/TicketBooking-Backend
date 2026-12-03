import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { LogoutAllSessionsHandler } from '../../../features/logout-all-sessions/logout-all-sessions.handler';
import { LogoutAllSessionsCommand } from '../../../features/logout-all-sessions/logout-all-sessions.command';
import { EndUserSessionsBody } from './end-user-sessions.interface';
import { SessionRevocationReason } from '../../../domain/auth-session/enums/session-revocation-reason.enum';

@Injectable()
export class EndUserSessionsProcessor {
  constructor(
    private readonly handler: LogoutAllSessionsHandler,
    private readonly inboxMessageRepository: IdentityAndAccessManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<EndUserSessionsBody>): Promise<void> {
    const command = new LogoutAllSessionsCommand(
      message.body.user_uuid,
      SessionRevocationReason.ROLE_CHANGED,
    );
    await this.handler.handle(command);

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
