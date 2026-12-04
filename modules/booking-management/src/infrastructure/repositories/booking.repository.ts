import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  FilterQuery,
  QueryOrder,
} from '@mikro-orm/postgresql';
import { Booking } from 'modules/booking-management/src/domain/booking/booking';
import { BookingStatus } from 'modules/booking-management/src/domain/booking/enums/booking-status.enum';
import { BookingListScope } from 'modules/booking-management/src/domain/booking/enums/booking-list-scope.enum';

export interface BookingListCriteria {
  user_uuid: string;
  status?: BookingStatus;
  scope?: BookingListScope;
  /** Needed by the upcoming / past scopes. */
  now: Date;
  page: number;
  limit: number;
}

@Injectable()
export class BookingRepository extends EntityRepository<Booking> {
  constructor(em: EntityManager) {
    super(em, Booking);
  }

  async save(booking: Booking | Booking[]) {
    await this.em.persist(booking).flush();
  }

  async findByUuid(uuid: string): Promise<Booking | null> {
    return this.findOne({ uuid }, { populate: ['seats'] });
  }

  /** Earlier holds of this user for this show, replaced by a new booking. */
  async findPendingForUserAndShow(
    user_uuid: string,
    show_uuid: string,
  ): Promise<Booking[]> {
    return this.find(
      { user_uuid, show_uuid, status: BookingStatus.PENDING },
      { populate: ['seats'] },
    );
  }

  /** Served by the partial index booking_pending_hold_expires_at_index. */
  async findExpiredHoldUuids(now: Date, limit: number): Promise<string[]> {
    const bookings = await this.find(
      { status: BookingStatus.PENDING, hold_expires_at: { $lte: now } },
      {
        fields: ['uuid'],
        orderBy: { hold_expires_at: QueryOrder.ASC },
        limit,
      },
    );
    return bookings.map((booking) => booking.uuid);
  }

  /**
   * Bookings a show cancellation still has to settle (Booking.cancelForShow):
   * unpaid holds, confirmed bookings, and owner-cancelled bookings that were
   * refunded only in part.
   */
  async findUuidsToSettleForShow(show_uuid: string): Promise<string[]> {
    const bookings = await this.find(
      {
        show_uuid,
        status: {
          $in: [
            BookingStatus.PENDING,
            BookingStatus.CONFIRMED,
            BookingStatus.CANCELLED,
          ],
        },
      },
      {
        fields: ['uuid', 'status', 'total_amount_minor', 'refund_amount_minor'],
        orderBy: { id: QueryOrder.ASC },
      },
    );
    return bookings
      .filter(
        (booking) =>
          booking.status !== BookingStatus.CANCELLED ||
          (booking.refund_amount_minor ?? 0) < booking.total_amount_minor,
      )
      .map((booking) => booking.uuid);
  }

  /**
   * "My bookings", newest first; the upcoming tab is soonest show first.
   * Expired (unpaid) holds are noise and only listed when asked for.
   */
  async search(criteria: BookingListCriteria) {
    const where: FilterQuery<Booking> = { user_uuid: criteria.user_uuid };
    let orderBy: Record<string, QueryOrder> = {
      created_at: QueryOrder.DESC,
      id: QueryOrder.DESC,
    };

    if (criteria.scope === BookingListScope.CANCELLED) {
      where.status = BookingStatus.CANCELLED;
    } else if (criteria.scope) {
      const upcoming = criteria.scope === BookingListScope.UPCOMING;
      where.status = BookingStatus.CONFIRMED;
      where.show_starts_at = upcoming
        ? { $gt: criteria.now }
        : { $lte: criteria.now };
      if (upcoming)
        orderBy = { show_starts_at: QueryOrder.ASC, id: QueryOrder.ASC };
    } else if (criteria.status) {
      where.status = criteria.status;
    } else {
      where.status = { $ne: BookingStatus.EXPIRED };
    }

    const [rows, total] = await this.findAndCount(where, {
      populate: ['seats'],
      orderBy,
      limit: criteria.limit,
      offset: (criteria.page - 1) * criteria.limit,
    });

    return { total, page: criteria.page, limit: criteria.limit, rows };
  }
}
