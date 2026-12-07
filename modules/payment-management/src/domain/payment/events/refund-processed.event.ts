import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';
import { RefundReason } from '../enums/refund-reason.enum';

export interface RefundProcessedPayload {
  refund_uuid: string;
  payment_uuid: string;
  booking_uuid: string;
  user_uuid: string;
  amount_minor: number;
  total_refunded_minor: number;
  currency: string;
  reason: RefundReason;
  processed_at: Date;
}

/** The gateway gave the money back. Notification tells the user. */
export class RefundProcessedEvent extends Event {
  type = 'ticket-booking.refund_processed';

  constructor(payload: RefundProcessedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as RefundProcessedPayload;
    return {
      refund_uuid: payload.refund_uuid,
      payment_uuid: payload.payment_uuid,
      booking_uuid: payload.booking_uuid,
      user_uuid: payload.user_uuid,
      amount_minor: payload.amount_minor,
      total_refunded_minor: payload.total_refunded_minor,
      currency: payload.currency,
      reason: payload.reason,
      processed_at: payload.processed_at,
    };
  }
}
