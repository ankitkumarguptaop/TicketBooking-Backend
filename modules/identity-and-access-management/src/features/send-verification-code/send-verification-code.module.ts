import { Module } from '@nestjs/common';
import { SendVerificationCodeController } from './send-verification-code.controller';
import { SendRegistrationVerificationCodeController } from './send-registration-verification-code.controller';
import { SendVerificationCodeHandler } from './send-verification-code.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';
import { MessagingModule } from '../../infrastructure/messaging/messaging.module';

@Module({
  imports: [IdentityHttpModule, MessagingModule],
  controllers: [
    SendVerificationCodeController,
    SendRegistrationVerificationCodeController,
  ],
  providers: [
    SendVerificationCodeHandler,
    UserAccountRepository,
    VerificationCodeRepository,
  ],
})
export class SendVerificationCodeModule {}
