import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { NotifySessionRevokedHandler } from '../../../features/notify-session-revoked/notify-session-revoked.handler';
import { NotifySessionRevokedCommand } from '../../../features/notify-session-revoked/notify-session-revoked.command';
import { NotifySessionRevokedBody } from './notify-session-revoked.interface';

@Injectable()
export class NotifySessionRevokedProcessor {
  constructor(
    private readonly handler: NotifySessionRevokedHandler,
    private readonly inboxMessageRepository: IdentityAndAccessManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<NotifySessionRevokedBody>): Promise<void> {
    const command = new NotifySessionRevokedCommand(
      message.body.session_uuid,
      message.body.user_uuid,
      message.body.reason,
    );
    await this.handler.handle(command);

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
