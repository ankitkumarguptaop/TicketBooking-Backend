import { Module } from '@nestjs/common';
import { RefreshSessionController } from './refresh-session.controller';
import { RefreshSessionHandler } from './refresh-session.handler';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [RefreshSessionController],
  providers: [
    RefreshSessionHandler,
    UserAccountRepository,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class RefreshSessionModule {}
