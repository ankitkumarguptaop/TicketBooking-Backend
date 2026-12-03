import { Module } from '@nestjs/common';
import { LogoutController } from './logout.controller';
import { LogoutHandler } from './logout.handler';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [LogoutController],
  providers: [
    LogoutHandler,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class LogoutModule {}
