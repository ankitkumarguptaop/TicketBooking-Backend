import { Injectable } from '@nestjs/common';
import { NotifySessionRevokedCommand } from './notify-session-revoked.command';
import { SessionEventsChannel } from '../../infrastructure/messaging/session-events.channel';

/** Fans the revocation out to every API instance's open SSE streams. */
@Injectable()
export class NotifySessionRevokedHandler {
  constructor(private readonly sessionEventsChannel: SessionEventsChannel) {}

  async handle(command: NotifySessionRevokedCommand): Promise<void> {
    await this.sessionEventsChannel.publish({
      session_uuid: command.session_uuid,
      user_uuid: command.user_uuid,
      reason: command.reason,
    });
  }
}
