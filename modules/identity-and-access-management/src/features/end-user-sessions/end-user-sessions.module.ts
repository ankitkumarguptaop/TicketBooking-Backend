import { Module } from '@nestjs/common';
import { LogoutAllSessionsHandler } from '../logout-all-sessions/logout-all-sessions.handler';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/** LogoutAllSessionsHandler without the HTTP side, for the message consumer. */
@Module({
  providers: [
    LogoutAllSessionsHandler,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
  exports: [LogoutAllSessionsHandler],
})
export class EndUserSessionsModule {}
