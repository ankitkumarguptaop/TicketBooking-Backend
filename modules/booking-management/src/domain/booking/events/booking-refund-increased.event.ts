import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface BookingRefundIncreasedPayload {
  booking_uuid: string;
  user_uuid: string;
  show_uuid: string;
  additional_refund_minor: number;
  total_refund_minor: number;
  currency: string;
  increased_at: Date;
}

/**
 * The owner had cancelled with a partial refund, then the cinema cancelled
 * the show: payment refunds the difference (additional_refund_minor) so the
 * user gets everything back. total_refund_minor never exceeds what was paid.
 */
export class BookingRefundIncreasedEvent extends Event {
  type = 'ticket-booking.booking_refund_increased';

  constructor(payload: BookingRefundIncreasedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as BookingRefundIncreasedPayload;
    return {
      booking_uuid: payload.booking_uuid,
      user_uuid: payload.user_uuid,
      show_uuid: payload.show_uuid,
      additional_refund_minor: payload.additional_refund_minor,
      total_refund_minor: payload.total_refund_minor,
      currency: payload.currency,
      increased_at: payload.increased_at,
    };
  }
}
