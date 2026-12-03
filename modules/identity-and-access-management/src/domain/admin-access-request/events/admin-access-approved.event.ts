import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class AdminAccessApprovedEvent extends Event {
  type = 'ticket-booking.admin_access_approved';

  constructor(payload: {
    request_uuid: string;
    user_uuid: string;
    decided_by_uuid: string;
    decided_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      request_uuid: this.payload.request_uuid,
      user_uuid: this.payload.user_uuid,
      decided_by_uuid: this.payload.decided_by_uuid,
      decided_at: this.payload.decided_at,
    };
  }
}
