import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class AdminRoleGrantedEvent extends Event {
  type = 'ticket-booking.admin_role_granted';

  constructor(payload: { user_uuid: string; granted_at: Date }) {
    super(payload, appName());
  }

  getBody() {
    return {
      user_uuid: this.payload.user_uuid,
      granted_at: this.payload.granted_at,
    };
  }
}
