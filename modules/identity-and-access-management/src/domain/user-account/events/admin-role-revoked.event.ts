import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class AdminRoleRevokedEvent extends Event {
  type = 'ticket-booking.admin_role_revoked';

  constructor(payload: {
    user_uuid: string;
    revoked_by_uuid: string;
    revoked_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      user_uuid: this.payload.user_uuid,
      revoked_by_uuid: this.payload.revoked_by_uuid,
      revoked_at: this.payload.revoked_at,
    };
  }
}
