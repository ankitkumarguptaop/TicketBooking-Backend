import { Module } from '@nestjs/common';
import { StreamSessionEventsController } from './stream-session-events.controller';
import { SessionEventsChannel } from '../../infrastructure/messaging/session-events.channel';

@Module({
  controllers: [StreamSessionEventsController],
  providers: [SessionEventsChannel],
})
export class StreamSessionEventsModule {}
