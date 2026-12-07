import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface BookingRejectedPayload {
  booking_uuid: string;
  payment_uuid: string;
  user_uuid: string;
  /** What the payment took: all of it goes back. */
  amount_minor: number;
  currency: string;
  reason: string;
  rejected_at: Date;
}

/**
 * Money arrived that this booking can't accept (the hold was over, the show
 * was cancelled, or the booking was already paid by another payment).
 * Payment refunds it in full: the compensating step of the payment saga.
 */
export class BookingRejectedEvent extends Event {
  type = 'ticket-booking.booking_rejected';

  constructor(payload: BookingRejectedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as BookingRejectedPayload;
    return {
      booking_uuid: payload.booking_uuid,
      payment_uuid: payload.payment_uuid,
      user_uuid: payload.user_uuid,
      amount_minor: payload.amount_minor,
      currency: payload.currency,
      reason: payload.reason,
      rejected_at: payload.rejected_at,
    };
  }
}
