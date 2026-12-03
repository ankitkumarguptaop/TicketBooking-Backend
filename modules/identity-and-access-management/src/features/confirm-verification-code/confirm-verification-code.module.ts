import { Module } from '@nestjs/common';
import { ConfirmVerificationCodeController } from './confirm-verification-code.controller';
import { ConfirmRegistrationVerificationCodeController } from './confirm-registration-verification-code.controller';
import { ConfirmVerificationCodeHandler } from './confirm-verification-code.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  imports: [IdentityHttpModule],
  controllers: [
    ConfirmVerificationCodeController,
    ConfirmRegistrationVerificationCodeController,
  ],
  providers: [
    ConfirmVerificationCodeHandler,
    UserAccountRepository,
    VerificationCodeRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class ConfirmVerificationCodeModule {}
