import { Module } from '@nestjs/common';
import { LoginUserAccountController } from './login-user-account.controller';
import { LoginUserAccountHandler } from './login-user-account.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  imports: [IdentityHttpModule],
  controllers: [LoginUserAccountController],
  providers: [
    LoginUserAccountHandler,
    UserAccountRepository,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class LoginUserAccountModule {}
