import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

/** A pending booking now holds its seats until hold_expires_at. */
export class SeatsHeldEvent extends Event {
  type = 'ticket-booking.seats_held';

  constructor(payload: {
    booking_uuid: string;
    show_uuid: string;
    show_seat_uuids: string[];
    hold_expires_at: Date;
    held_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      booking_uuid: this.payload.booking_uuid,
      show_uuid: this.payload.show_uuid,
      show_seat_uuids: this.payload.show_seat_uuids,
      hold_expires_at: this.payload.hold_expires_at,
      held_at: this.payload.held_at,
    };
  }
}
