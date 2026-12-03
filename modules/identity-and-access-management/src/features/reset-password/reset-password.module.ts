import { Module } from '@nestjs/common';
import { ResetPasswordController } from './reset-password.controller';
import { ChangePasswordController } from './change-password.controller';
import { ResetPasswordHandler } from './reset-password.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [ResetPasswordController, ChangePasswordController],
  providers: [
    ResetPasswordHandler,
    UserAccountRepository,
    VerificationCodeRepository,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class ResetPasswordModule {}
