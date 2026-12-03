import { Module } from '@nestjs/common';
import { RevokeAdminRoleController } from './revoke-admin-role.controller';
import { RevokeAdminRoleHandler } from './revoke-admin-role.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

@Module({
  controllers: [RevokeAdminRoleController],
  providers: [
    RevokeAdminRoleHandler,
    UserAccountRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class RevokeAdminRoleModule {}
