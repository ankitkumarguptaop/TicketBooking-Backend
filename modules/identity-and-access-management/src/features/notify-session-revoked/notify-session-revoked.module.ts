import { Module } from '@nestjs/common';
import { NotifySessionRevokedHandler } from './notify-session-revoked.handler';
import { SessionEventsChannel } from '../../infrastructure/messaging/session-events.channel';

@Module({
  providers: [NotifySessionRevokedHandler, SessionEventsChannel],
  exports: [NotifySessionRevokedHandler],
})
export class NotifySessionRevokedModule {}
