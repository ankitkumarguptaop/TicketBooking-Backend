import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { ReleaseBookingHoldCommand } from './release-booking-hold.command';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Booking } from '../../domain/booking/booking';
import { BookingNotFound } from '../../domain/booking/exceptions/exceptions';
import { SocketIoEventBus } from 'modules/shared/infrastructure/websocket/socket-io-event-bus';

/** The user lets go of their hold before paying. Not pending any more -> InvalidBookingTransition (409). */
@Injectable()
export class ReleaseBookingHoldHandler {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly socketIoEventBus: SocketIoEventBus,
  ) {}

  async handle(command: ReleaseBookingHoldCommand): Promise<Booking> {
    const booking = await this.apply(command);

    await this.socketIoEventBus.publishAll(booking.getSocketEvents());

    return booking;
  }

  @Transactional()
  private async apply(command: ReleaseBookingHoldCommand): Promise<Booking> {
    const booking = await this.bookingRepository.findByUuid(
      command.booking_uuid,
    );
    // Someone else's booking reads as "not found".
    if (!booking?.belongsTo(command.user_uuid)) throw new BookingNotFound();

    const now = new Date();
    booking.abandon(now);

    await this.bookingRepository.save(booking);
    await this.showSeatRepository.syncWithBooking(booking, now);
    await this.outboxMessageRepository.storeOutboxMessages(
      booking.getMessages(),
    );

    return booking;
  }
}
