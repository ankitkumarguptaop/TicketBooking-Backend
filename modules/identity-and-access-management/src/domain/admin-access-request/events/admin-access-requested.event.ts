import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class AdminAccessRequestedEvent extends Event {
  type = 'ticket-booking.admin_access_requested';

  constructor(payload: {
    request_uuid: string;
    user_uuid: string;
    requested_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      request_uuid: this.payload.request_uuid,
      user_uuid: this.payload.user_uuid,
      requested_at: this.payload.requested_at,
    };
  }
}
