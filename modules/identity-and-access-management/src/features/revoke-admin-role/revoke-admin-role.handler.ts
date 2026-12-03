import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { RevokeAdminRoleCommand } from './revoke-admin-role.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { UserAccountNotFound } from '../../domain/user-account/exceptions/exceptions';

/** The user's sessions end asynchronously: the admin_role_revoked consumer. */
@Injectable()
export class RevokeAdminRoleHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  @Transactional()
  async handle(command: RevokeAdminRoleCommand): Promise<void> {
    const userAccount = await this.userAccountRepository.findOne({
      uuid: command.user_uuid,
    });
    if (!userAccount) throw new UserAccountNotFound();

    userAccount.revokeAdminRole(command.revoked_by_uuid, new Date());

    await this.userAccountRepository.save(userAccount);
    await this.outboxMessageRepository.storeOutboxMessages(
      userAccount.getMessages(),
    );
  }
}
