import { Module } from '@nestjs/common';
import { RevokeSessionController } from './revoke-session.controller';
import { RevokeSessionHandler } from './revoke-session.handler';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { IdentityHttpModule } from '../../infrastructure/http/http.module';

@Module({
  imports: [IdentityHttpModule],
  controllers: [RevokeSessionController],
  providers: [
    RevokeSessionHandler,
    AuthSessionRepository,
    IdentityAndAccessManagementOutboxMessageRepository,
  ],
})
export class RevokeSessionModule {}
