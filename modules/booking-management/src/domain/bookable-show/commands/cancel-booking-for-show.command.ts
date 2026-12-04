import { Command } from 'modules/shared/domain/common/command';
import { appName } from '../../common/app-name';

export interface CancelBookingForShowPayload {
  booking_uuid: string;
  show_uuid: string;
  reason: string | null;
}

/**
 * Fan-out step of the show-cancellation saga: one message per affected
 * booking, so each booking is cancelled in its own transaction and a
 * failure retries only that booking. Sent through booking's own outbox to
 * its own queue.
 */
export class CancelBookingForShowCommand extends Command {
  type = 'ticket-booking.cancel_booking_for_show';

  constructor(payload: CancelBookingForShowPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as CancelBookingForShowPayload;
    return {
      booking_uuid: payload.booking_uuid,
      show_uuid: payload.show_uuid,
      reason: payload.reason,
    };
  }
}
