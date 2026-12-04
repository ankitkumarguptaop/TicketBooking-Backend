import { Event } from 'modules/shared/domain/common/event';
import { appName } from '../../common/app-name';

export interface MovieAddedPayload {
  movie_uuid: string;
  title: string;
  added_at: Date;
}

export class MovieAddedEvent extends Event {
  type = 'ticket-booking.movie_added';

  constructor(payload: MovieAddedPayload) {
    super(payload, appName());
  }

  getBody() {
    const payload = this.payload as MovieAddedPayload;
    return {
      movie_uuid: payload.movie_uuid,
      title: payload.title,
      added_at: payload.added_at,
    };
  }
}
