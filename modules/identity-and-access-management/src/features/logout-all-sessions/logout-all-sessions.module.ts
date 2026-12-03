import { Module } from '@nestjs/common';
import { LogoutAllSessionsController } from './logout-all-sessions.controller';
import { LogoutAllSessionsHandler } from './logout-all-sessions.handler';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [LogoutAllSessionsController],
  providers: [
    LogoutAllSessionsHandler,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
  exports: [LogoutAllSessionsHandler],
})
export class LogoutAllSessionsModule {}
