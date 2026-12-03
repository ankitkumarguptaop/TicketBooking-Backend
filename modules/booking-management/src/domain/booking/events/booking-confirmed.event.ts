import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export class BookingConfirmedEvent extends Event {
  type = 'ticket-booking.booking_confirmed';

  constructor(payload: {
    booking_uuid: string;
    user_uuid: string;
    show_uuid: string;
    total_amount_minor: number;
    currency: string;
    confirmed_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      booking_uuid: this.payload.booking_uuid,
      user_uuid: this.payload.user_uuid,
      show_uuid: this.payload.show_uuid,
      total_amount_minor: this.payload.total_amount_minor,
      currency: this.payload.currency,
      confirmed_at: this.payload.confirmed_at,
    };
  }
}
