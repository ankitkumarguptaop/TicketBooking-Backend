import { Module } from '@nestjs/common';
import { EndUserSessionsModule } from '../../../features/end-user-sessions/end-user-sessions.module';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { EndUserSessionsProcessor } from './end-user-sessions.processor';

@Module({
  imports: [EndUserSessionsModule],
  providers: [
    EndUserSessionsProcessor,
    IdentityAndAccessManagementInboxMessageRepository,
  ],
  exports: [EndUserSessionsProcessor],
})
export class EndUserSessionsProcessorModule {}
