import { Module } from '@nestjs/common';
import { PurgeExpiredSessions } from './purge-expired-sessions.command';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { CliRuntimeModule } from 'modules/shared/infrastructure/cli-commands/cli-runtime.module';

@Module({
  imports: [CliRuntimeModule],
  providers: [PurgeExpiredSessions, AuthSessionRepository],
})
export class PurgeExpiredSessionsModule {}
