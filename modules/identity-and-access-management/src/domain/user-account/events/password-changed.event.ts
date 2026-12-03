import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class PasswordChangedEvent extends Event {
  type = 'ticket-booking.password_changed';

  constructor(payload: { user_uuid: string; changed_at: Date }) {
    super(payload, appName());
  }

  getBody() {
    return {
      user_uuid: this.payload.user_uuid,
      changed_at: this.payload.changed_at,
    };
  }
}
