import { Module } from '@nestjs/common';
import { GrantAdminRoleHandler } from './grant-admin-role.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

@Module({
  providers: [
    GrantAdminRoleHandler,
    UserAccountRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
  exports: [GrantAdminRoleHandler],
})
export class GrantAdminRoleModule {}
