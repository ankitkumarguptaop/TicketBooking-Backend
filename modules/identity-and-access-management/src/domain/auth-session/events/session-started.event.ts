import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class SessionStartedEvent extends Event {
  type = 'ticket-booking.session_started';

  constructor(payload: {
    session_uuid: string;
    user_uuid: string;
    device_name: string | null;
    ip_address: string | null;
    started_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      session_uuid: this.payload.session_uuid,
      user_uuid: this.payload.user_uuid,
      device_name: this.payload.device_name,
      ip_address: this.payload.ip_address,
      started_at: this.payload.started_at,
    };
  }
}
