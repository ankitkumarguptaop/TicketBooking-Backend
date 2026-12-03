import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class RefreshTokenReuseDetectedEvent extends Event {
  type = 'ticket-booking.refresh_token_reuse_detected';

  constructor(payload: {
    session_uuid: string;
    user_uuid: string;
    detected_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      session_uuid: this.payload.session_uuid,
      user_uuid: this.payload.user_uuid,
      detected_at: this.payload.detected_at,
    };
  }
}
