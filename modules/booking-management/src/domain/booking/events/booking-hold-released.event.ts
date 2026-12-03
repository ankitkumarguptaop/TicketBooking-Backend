import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';
import { HoldReleaseReason } from '../enums/hold-release-reason.enum';

/** Not paid in time, or replaced by a newer booking of the same user and show. */
export class BookingHoldReleasedEvent extends Event {
  type = 'ticket-booking.booking_hold_released';

  constructor(payload: {
    booking_uuid: string;
    show_uuid: string;
    reason: HoldReleaseReason;
    released_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      booking_uuid: this.payload.booking_uuid,
      show_uuid: this.payload.show_uuid,
      reason: this.payload.reason,
      released_at: this.payload.released_at,
    };
  }
}
