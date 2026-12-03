import { SocketEvent } from 'modules/shared/domain/common/socket-event';
import type { Booking } from '../booking';
import { BookingStatus } from '../enums/booking-status.enum';
import { ShowSeatStatus } from '../../show-seat/enums/show-seat-status.enum';
import { createShowRoomId } from './rooms';

/**
 * Everyone looking at this show's seat map: these seats changed status.
 * A UI hint, not a guarantee: GET /shows/:show_uuid/seat-map and the
 * conditional UPDATE stay the source of truth. No booking or user uuid in
 * the body: the seat map is public.
 */
export class SeatsChangedSocketEvent extends SocketEvent {
  event = 'seats-changed';

  constructor(readonly booking: Booking) {
    super(booking);
  }

  getRooms() {
    return [createShowRoomId(this.booking.show_uuid)];
  }

  getBody() {
    const status = seatStatusOf(this.booking.status);
    return {
      show_uuid: this.booking.show_uuid,
      seats: this.booking.seats
        .getItems()
        .map((seat) => ({ uuid: seat.show_seat_uuid, status })),
    };
  }
}

/** Same mapping BookingRepository applies to show_seat rows. */
function seatStatusOf(status: BookingStatus): ShowSeatStatus {
  switch (status) {
    case BookingStatus.PENDING:
      return ShowSeatStatus.HELD;
    case BookingStatus.CONFIRMED:
      return ShowSeatStatus.BOOKED;
    default:
      return ShowSeatStatus.AVAILABLE;
  }
}
