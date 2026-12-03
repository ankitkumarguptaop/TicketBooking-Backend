import { Module } from '@nestjs/common';
import { NotifySessionRevokedModule } from '../../../features/notify-session-revoked/notify-session-revoked.module';
import { IdentityAndAccessManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { NotifySessionRevokedProcessor } from './notify-session-revoked.processor';

@Module({
  imports: [NotifySessionRevokedModule],
  providers: [
    NotifySessionRevokedProcessor,
    IdentityAndAccessManagementInboxMessageRepository,
  ],
  exports: [NotifySessionRevokedProcessor],
})
export class NotifySessionRevokedProcessorModule {}
