import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';
import { CancellationCause } from '../enums/cancellation-cause.enum';

export interface BookingCancelledPayload {
  booking_uuid: string;
  user_uuid: string;
  show_uuid: string;
  cause: CancellationCause;
  refund_amount_minor: number;
  currency: string;
  cancelled_at: Date;
}

/** Payment refunds refund_amount_minor; the seats go back on sale (or are withdrawn with the show). */
export class BookingCancelledEvent extends Event {
  type = 'ticket-booking.booking_cancelled';

  constructor(payload: BookingCancelledPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as BookingCancelledPayload;
    return {
      booking_uuid: payload.booking_uuid,
      user_uuid: payload.user_uuid,
      show_uuid: payload.show_uuid,
      cause: payload.cause,
      refund_amount_minor: payload.refund_amount_minor,
      currency: payload.currency,
      cancelled_at: payload.cancelled_at,
    };
  }
}
