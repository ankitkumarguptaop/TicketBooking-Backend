import { RefundReason } from '../enums/refund-reason.enum';

export interface StartPaymentInterface {
  booking_uuid: string;
  user_uuid: string;
  amount_minor: number;
  currency: string;
  now: Date;
}

export interface RequestRefundInterface {
  amount_minor: number;
  reason: RefundReason;
  /**
   * Id of the message that asked for this refund. Unique per refund, so a
   * redelivered event can never create a second refund.
   */
  source_message_id: string;
  now: Date;
}
