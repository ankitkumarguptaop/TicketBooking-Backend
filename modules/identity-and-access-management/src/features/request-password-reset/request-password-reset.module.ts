import { Module } from '@nestjs/common';
import { RequestPasswordResetController } from './request-password-reset.controller';
import { RequestPasswordChangeCodeController } from './request-password-change-code.controller';
import { RequestPasswordResetHandler } from './request-password-reset.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';
import { MessagingModule } from '../../infrastructure/messaging/messaging.module';

@Module({
  imports: [IdentityHttpModule, MessagingModule],
  controllers: [
    RequestPasswordResetController,
    RequestPasswordChangeCodeController,
  ],
  providers: [
    RequestPasswordResetHandler,
    UserAccountRepository,
    VerificationCodeRepository,
  ],
})
export class RequestPasswordResetModule {}
