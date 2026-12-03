import { Injectable, Logger } from '@nestjs/common';
import { OptimisticLockError, Transactional } from '@mikro-orm/core';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Booking } from '../../domain/booking/booking';
import { BookingStatus } from '../../domain/booking/enums/booking-status.enum';
import { SocketIoEventBus } from 'modules/shared/infrastructure/websocket/socket-io-event-bus';

const BATCH_SIZE = 100;

/**
 * Frees the seats of every pending booking whose 10-minute hold ran out.
 * One small transaction per booking: a payment that confirms a booking in
 * between makes that one save fail on the version column, and the sweep
 * just moves on.
 */
@Injectable()
export class ExpireBookingHoldsHandler {
  private readonly logger = new Logger(ExpireBookingHoldsHandler.name);

  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly socketIoEventBus: SocketIoEventBus,
  ) {}

  async handle(now: Date = new Date()): Promise<number> {
    const uuids = await this.bookingRepository.findExpiredHoldUuids(
      now,
      BATCH_SIZE,
    );

    let expired = 0;
    for (const uuid of uuids) {
      try {
        const booking = await this.expire(uuid, now);
        if (!booking) continue;

        await this.socketIoEventBus.publishAll(booking.getSocketEvents());
        expired++;
      } catch (error) {
        // A payment confirmed it in between: that one wins, which is fine.
        if (!(error instanceof OptimisticLockError)) throw error;
      }
    }

    if (expired > 0) this.logger.log(`Expired ${expired} booking hold(s)`);
    return expired;
  }

  @Transactional()
  private async expire(uuid: string, now: Date): Promise<Booking | null> {
    const booking = await this.bookingRepository.findByUuid(uuid);
    // Paid or expired by someone else since the query: nothing to do.
    if (
      !booking ||
      booking.status !== BookingStatus.PENDING ||
      !booking.isHoldOver(now)
    ) {
      return null;
    }

    booking.expire(now);

    await this.bookingRepository.save(booking);
    await this.showSeatRepository.syncWithBooking(booking, now);
    await this.outboxMessageRepository.storeOutboxMessages(
      booking.getMessages(),
    );

    return booking;
  }
}
