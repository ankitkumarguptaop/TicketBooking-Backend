import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface ScreenLayoutChangedPayload {
  screen_uuid: string;
  theatre_uuid: string;
  seat_count: number;
  changed_at: Date;
}

export class ScreenLayoutChangedEvent extends Event {
  type = 'ticket-booking.screen_layout_changed';

  constructor(payload: ScreenLayoutChangedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as ScreenLayoutChangedPayload;
    return {
      screen_uuid: payload.screen_uuid,
      theatre_uuid: payload.theatre_uuid,
      seat_count: payload.seat_count,
      changed_at: payload.changed_at,
    };
  }
}
