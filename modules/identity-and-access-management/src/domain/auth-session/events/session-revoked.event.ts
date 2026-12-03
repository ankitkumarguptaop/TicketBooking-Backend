import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class SessionRevokedEvent extends Event {
  type = 'ticket-booking.session_revoked';

  constructor(payload: {
    session_uuid: string;
    user_uuid: string;
    reason: string;
    revoked_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      session_uuid: this.payload.session_uuid,
      user_uuid: this.payload.user_uuid,
      reason: this.payload.reason,
      revoked_at: this.payload.revoked_at,
    };
  }
}
