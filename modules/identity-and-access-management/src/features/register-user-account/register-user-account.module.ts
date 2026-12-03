import { Module } from '@nestjs/common';
import { RegisterUserAccountController } from './register-user-account.controller';
import { RegisterUserAccountHandler } from './register-user-account.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [RegisterUserAccountController],
  providers: [
    RegisterUserAccountHandler,
    UserAccountRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class RegisterUserAccountModule {}
