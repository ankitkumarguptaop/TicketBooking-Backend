import { RefundReason } from '../../domain/payment/enums/refund-reason.enum';

/** Built by the processors of booking_cancelled, booking_refund_increased and booking_rejected. */
export class RequestRefundCommand {
  constructor(
    public readonly booking_uuid: string,
    public readonly amount_minor: number,
    public readonly reason: RefundReason,
    /** The triggering message: one refund per message, ever. */
    public readonly source_message_id: string,
  ) {}
}
