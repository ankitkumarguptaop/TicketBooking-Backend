import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface RefundFailedPayload {
  refund_uuid: string;
  payment_uuid: string;
  booking_uuid: string;
  amount_minor: number;
  currency: string;
  failure_reason: string | null;
  failed_at: Date;
}

/** The gateway refused the refund. Needs a human: alert on this event. */
export class RefundFailedEvent extends Event {
  type = 'ticket-booking.refund_failed';

  constructor(payload: RefundFailedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as RefundFailedPayload;
    return {
      refund_uuid: payload.refund_uuid,
      payment_uuid: payload.payment_uuid,
      booking_uuid: payload.booking_uuid,
      amount_minor: payload.amount_minor,
      currency: payload.currency,
      failure_reason: payload.failure_reason,
      failed_at: payload.failed_at,
    };
  }
}
