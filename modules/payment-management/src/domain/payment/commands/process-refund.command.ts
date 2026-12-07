import { Command } from 'modules/shared/domain/common/command';
import { appName } from '../../common/app-name';

export interface ProcessRefundPayload {
  payment_uuid: string;
  refund_uuid: string;
}

/**
 * Sent to itself: "ask the gateway for this refund". The refund row is
 * committed first (with this command in the outbox), so a crash before or
 * after the gateway call only means the call is made again with the same
 * idempotency key: the money is returned once.
 */
export class ProcessRefundCommand extends Command {
  type = 'ticket-booking.process_refund';

  constructor(payload: ProcessRefundPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as ProcessRefundPayload;
    return {
      payment_uuid: payload.payment_uuid,
      refund_uuid: payload.refund_uuid,
    };
  }
}
