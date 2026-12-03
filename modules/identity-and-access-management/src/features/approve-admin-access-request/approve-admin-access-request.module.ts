import { Module } from '@nestjs/common';
import { ApproveAdminAccessRequestController } from './approve-admin-access-request.controller';
import { ApproveAdminAccessRequestHandler } from './approve-admin-access-request.handler';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AdminAccessRequestPresenter } from '../../infrastructure/http/transformers/admin-access-request.presenter';

@Module({
  controllers: [ApproveAdminAccessRequestController],
  providers: [
    ApproveAdminAccessRequestHandler,
    AdminAccessRequestRepository,
    UserAccountRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
    ResourceManager,
    AdminAccessRequestPresenter,
  ],
})
export class ApproveAdminAccessRequestModule {}
