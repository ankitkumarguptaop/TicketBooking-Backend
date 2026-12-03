import { Module } from '@nestjs/common';
import { UpdateUserDetailsController } from './update-user-details.controller';
import { UpdateUserDetailsHandler } from './update-user-details.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [UpdateUserDetailsController],
  providers: [UpdateUserDetailsHandler, UserAccountRepository, ResourceManager],
})
export class UpdateUserDetailsModule {}
