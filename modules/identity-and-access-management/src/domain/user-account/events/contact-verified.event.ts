import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class ContactVerifiedEvent extends Event {
  type = 'ticket-booking.contact_verified';

  constructor(payload: {
    user_uuid: string;
    channel: string;
    verified_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      user_uuid: this.payload.user_uuid,
      channel: this.payload.channel,
      verified_at: this.payload.verified_at,
    };
  }
}
