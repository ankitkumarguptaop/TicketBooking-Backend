import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

/** Payment refunds refund_amount_minor; the seats go back on sale. */
export class BookingCancelledEvent extends Event {
  type = 'ticket-booking.booking_cancelled';

  constructor(payload: {
    booking_uuid: string;
    user_uuid: string;
    refund_amount_minor: number;
    cancelled_at: Date;
  }) {
    super(payload, appName());
  }

  getBody() {
    return {
      booking_uuid: this.payload.booking_uuid,
      user_uuid: this.payload.user_uuid,
      refund_amount_minor: this.payload.refund_amount_minor,
      cancelled_at: this.payload.cancelled_at,
    };
  }
}
