import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface ShowCancelledPayload {
  show_uuid: string;
  screen_uuid: string;
  starts_at: Date;
  ends_at: Date;
  reason: string | null;
  cancelled_at: Date;
}

/**
 * Starts the show-cancellation saga: booking-management stops sales and
 * cancels + refunds every booking of the show. Carries the show's times so
 * a consumer that never saw ShowScheduled can still record the show.
 */
export class ShowCancelledEvent extends Event {
  type = 'ticket-booking.show_cancelled';

  constructor(payload: ShowCancelledPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as ShowCancelledPayload;
    return {
      show_uuid: payload.show_uuid,
      screen_uuid: payload.screen_uuid,
      starts_at: payload.starts_at,
      ends_at: payload.ends_at,
      reason: payload.reason,
      cancelled_at: payload.cancelled_at,
    };
  }
}
