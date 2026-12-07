import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface PaymentSucceededPayload {
  payment_uuid: string;
  booking_uuid: string;
  user_uuid: string;
  amount_minor: number;
  currency: string;
  /** When the gateway took the money (not when we heard about it). */
  paid_at: Date;
}

/** Booking confirms (or rejects, when the hold is over) on this event. */
export class PaymentSucceededEvent extends Event {
  type = 'ticket-booking.payment_succeeded';

  constructor(payload: PaymentSucceededPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as PaymentSucceededPayload;
    return {
      payment_uuid: payload.payment_uuid,
      booking_uuid: payload.booking_uuid,
      user_uuid: payload.user_uuid,
      amount_minor: payload.amount_minor,
      currency: payload.currency,
      paid_at: payload.paid_at,
    };
  }
}
