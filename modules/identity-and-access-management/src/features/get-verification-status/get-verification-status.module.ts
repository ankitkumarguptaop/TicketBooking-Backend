import { Module } from '@nestjs/common';
import { GetVerificationStatusController } from './get-verification-status.controller';
import { GetUserProfileHandler } from '../get-user-profile/get-user-profile.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  imports: [IdentityHttpModule],
  controllers: [GetVerificationStatusController],
  providers: [GetUserProfileHandler, UserAccountRepository, ResourceManager],
})
export class GetVerificationStatusModule {}
