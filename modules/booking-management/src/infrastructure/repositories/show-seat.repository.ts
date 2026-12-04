import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  QueryOrder,
  raw,
} from '@mikro-orm/postgresql';
import { ShowSeat } from 'modules/booking-management/src/domain/show-seat/show-seat';
import { ShowSeatSeed } from 'modules/booking-management/src/domain/show-seat/interfaces/show-seat';
import { ShowSeatStatus } from 'modules/booking-management/src/domain/show-seat/enums/show-seat-status.enum';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';

/**
 * show_seat is where "a seat for a show is sold at most once" is enforced:
 * every status change is ONE conditional UPDATE (WHERE status = ...), so
 * two buyers racing for a seat can't both match the row.
 */
@Injectable()
export class ShowSeatRepository extends EntityRepository<ShowSeat> {
  constructor(em: EntityManager) {
    super(em, ShowSeat);
  }

  async findByShow(show_uuid: string): Promise<ShowSeat[]> {
    return this.find(
      { show_uuid },
      { orderBy: { grid_row: QueryOrder.ASC, grid_col: QueryOrder.ASC } },
    );
  }

  async findByUuids(
    show_uuid: string,
    show_seat_uuids: string[],
  ): Promise<ShowSeat[]> {
    return this.find({ show_uuid, uuid: { $in: show_seat_uuids } });
  }

  /**
   * Puts a show's seats on sale: from ShowScheduled (CreateShowSeatsProcessor),
   * or, as a fallback, from the catalog port the first time the show is
   * looked at. The unique (show_uuid, seat_uuid) makes a second or
   * concurrent call a no-op.
   */
  async ensureForShow(show_uuid: string, seeds: ShowSeatSeed[]): Promise<void> {
    if (!seeds.length) return;
    if ((await this.count({ show_uuid })) >= seeds.length) return;

    await this.em.upsertMany(
      ShowSeat,
      seeds.map((seed) => ShowSeat.available(show_uuid, seed)),
      {
        onConflictFields: ['show_uuid', 'seat_uuid'],
        onConflictAction: 'ignore',
      },
    );
  }

  /**
   * All or none: a seat someone else holds (or a concurrent request just
   * took) doesn't match `status = available`. Returns how many rows were
   * held; the caller rolls back when it is fewer than asked for.
   */
  async holdForBooking(booking: Booking, now: Date): Promise<number> {
    const show_seat_uuids = booking.seats
      .getItems()
      .map((seat) => seat.show_seat_uuid);

    return this.em.nativeUpdate(
      ShowSeat,
      {
        show_uuid: booking.show_uuid,
        uuid: { $in: show_seat_uuids },
        status: ShowSeatStatus.AVAILABLE,
      },
      {
        status: ShowSeatStatus.HELD,
        booking_uuid: booking.uuid,
        version: raw('version + 1'),
        updated_at: now,
      },
    );
  }

  /**
   * The show was cancelled: every free seat leaves the sale for good.
   * Held and booked seats stay with their booking until that booking is
   * settled (withdrawForBooking). A hold racing this UPDATE either commits
   * first (its booking is then found and settled) or finds the seat
   * withdrawn and rolls back.
   */
  async withdrawAvailable(show_uuid: string, now: Date): Promise<number> {
    return this.em.nativeUpdate(
      ShowSeat,
      { show_uuid, status: ShowSeatStatus.AVAILABLE },
      {
        status: ShowSeatStatus.WITHDRAWN,
        version: raw('version + 1'),
        updated_at: now,
      },
    );
  }

  /** The booking was settled because its show was cancelled: its seats are withdrawn. */
  async withdrawForBooking(booking: Booking, now: Date): Promise<void> {
    await this.em.nativeUpdate(
      ShowSeat,
      {
        booking_uuid: booking.uuid,
        status: { $in: [ShowSeatStatus.HELD, ShowSeatStatus.BOOKED] },
      },
      {
        status: ShowSeatStatus.WITHDRAWN,
        booking_uuid: null,
        version: raw('version + 1'),
        updated_at: now,
      },
    );
  }

  /** Moves the booking's seats to match its new status. */
  async syncWithBooking(booking: Booking, now: Date): Promise<void> {
    if (booking.status === BookingStatus.CONFIRMED) {
      await this.em.nativeUpdate(
        ShowSeat,
        { booking_uuid: booking.uuid, status: ShowSeatStatus.HELD },
        {
          status: ShowSeatStatus.BOOKED,
          version: raw('version + 1'),
          updated_at: now,
        },
      );
      return;
    }

    if (
      [
        BookingStatus.CANCELLED,
        BookingStatus.EXPIRED,
        BookingStatus.FAILED,
      ].includes(booking.status)
    ) {
      await this.em.nativeUpdate(
        ShowSeat,
        { booking_uuid: booking.uuid },
        {
          status: ShowSeatStatus.AVAILABLE,
          booking_uuid: null,
          version: raw('version + 1'),
          updated_at: now,
        },
      );
    }
  }
}
