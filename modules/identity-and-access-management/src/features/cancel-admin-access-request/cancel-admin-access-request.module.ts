import { Module } from '@nestjs/common';
import { CancelAdminAccessRequestController } from './cancel-admin-access-request.controller';
import { CancelAdminAccessRequestHandler } from './cancel-admin-access-request.handler';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

@Module({
  controllers: [CancelAdminAccessRequestController],
  providers: [
    CancelAdminAccessRequestHandler,
    AdminAccessRequestRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class CancelAdminAccessRequestModule {}
