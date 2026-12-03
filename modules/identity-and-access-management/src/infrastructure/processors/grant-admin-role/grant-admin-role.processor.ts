import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { GrantAdminRoleHandler } from '../../../features/grant-admin-role/grant-admin-role.handler';
import { GrantAdminRoleCommand } from '../../../features/grant-admin-role/grant-admin-role.command';
import { GrantAdminRoleBody } from './grant-admin-role.interface';

@Injectable()
export class GrantAdminRoleProcessor {
  constructor(
    private readonly handler: GrantAdminRoleHandler,
    private readonly inboxMessageRepository: IdentityAndAccessManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<GrantAdminRoleBody>): Promise<void> {
    const command = new GrantAdminRoleCommand(message.body.user_uuid);
    await this.handler.handle(command);

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
