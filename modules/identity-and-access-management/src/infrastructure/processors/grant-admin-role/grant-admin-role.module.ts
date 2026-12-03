import { Module } from '@nestjs/common';
import { GrantAdminRoleModule } from '../../../features/grant-admin-role/grant-admin-role.module';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { GrantAdminRoleProcessor } from './grant-admin-role.processor';

@Module({
  imports: [GrantAdminRoleModule],
  providers: [
    GrantAdminRoleProcessor,
    IdentityAndAccessManagementInboxMessageRepository,
  ],
  exports: [GrantAdminRoleProcessor],
})
export class GrantAdminRoleProcessorModule {}
