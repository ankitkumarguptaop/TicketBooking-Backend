import { Module } from '@nestjs/common';
import { ListAdminsController } from './list-admins.controller';
import { ListAdminsHandler } from './list-admins.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListAdminsController],
  providers: [
    ListAdminsHandler,
    UserAccountRepository,
    AdminAccessRequestRepository,
    ResourceManager,
  ],
})
export class ListAdminsModule {}
