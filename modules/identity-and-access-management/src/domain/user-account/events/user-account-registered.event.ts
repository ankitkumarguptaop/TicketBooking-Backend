import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class UserAccountRegisteredEvent extends Event {
  type = 'ticket-booking.user_account_registered';

  constructor(payload: {
    user_uuid: string;
    email: string;
    registered_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      user_uuid: this.payload.user_uuid,
      email: this.payload.email,
      registered_at: this.payload.registered_at,
    };
  }
}
