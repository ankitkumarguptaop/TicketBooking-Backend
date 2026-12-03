import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class AdminAccessRequestCancelledEvent extends Event {
  type = 'ticket-booking.admin_access_request_cancelled';

  constructor(payload: {
    request_uuid: string;
    user_uuid: string;
    cancelled_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      request_uuid: this.payload.request_uuid,
      user_uuid: this.payload.user_uuid,
      cancelled_at: this.payload.cancelled_at,
    };
  }
}
