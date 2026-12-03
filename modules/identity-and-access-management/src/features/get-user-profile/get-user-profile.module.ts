import { Module } from '@nestjs/common';
import { GetUserProfileController } from './get-user-profile.controller';
import { GetUserProfileHandler } from './get-user-profile.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetUserProfileController],
  providers: [GetUserProfileHandler, UserAccountRepository, ResourceManager],
  exports: [GetUserProfileHandler],
})
export class GetUserProfileModule {}
