import { Injectable } from '@nestjs/common';
import { GrantAdminRoleCommand } from './grant-admin-role.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/**
 * Runs inside the processor's transaction (admin_access_approved).
 * A user deleted in the meantime is skipped: nothing to grant.
 */
@Injectable()
export class GrantAdminRoleHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  async handle(command: GrantAdminRoleCommand): Promise<void> {
    const userAccount = await this.userAccountRepository.findOne({
      uuid: command.user_uuid,
    });
    if (!userAccount) return;

    userAccount.grantAdminRole(new Date());

    await this.userAccountRepository.save(userAccount);
    await this.outboxMessageRepository.storeOutboxMessages(
      userAccount.getMessages(),
    );
  }
}
