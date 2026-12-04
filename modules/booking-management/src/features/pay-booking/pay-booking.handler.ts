import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { PayBookingCommand } from './pay-booking.command';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Booking } from '../../domain/booking/booking';
import {
  BookingNotFound,
  ShowNotBookable,
} from '../../domain/booking/exceptions/exceptions';
import { SocketIoEventBus } from 'modules/shared/infrastructure/websocket/socket-io-event-bus';

/** Stand-in for the payment module: confirms the booking (only within the hold window). */
@Injectable()
export class PayBookingHandler {
  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly socketIoEventBus: SocketIoEventBus,
  ) {}

  async handle(command: PayBookingCommand): Promise<Booking> {
    const booking = await this.apply(command);

    await this.socketIoEventBus.publishAll(booking.getSocketEvents());

    return booking;
  }

  @Transactional()
  private async apply(command: PayBookingCommand): Promise<Booking> {
    const booking = await this.bookingRepository.findByUuid(
      command.booking_uuid,
    );
    // Someone else's booking reads as "not found".
    if (!booking?.belongsTo(command.user_uuid)) throw new BookingNotFound();

    // The show was cancelled while the user was paying: don't take the
    // money. The saga releases this hold (CancelBookingForShowProcessor).
    const show = await this.bookableShowRepository.findByUuid(
      booking.show_uuid,
    );
    if (show?.isCancelled()) throw new ShowNotBookable();

    const now = new Date();
    booking.confirm(now);

    await this.bookingRepository.save(booking);
    await this.showSeatRepository.syncWithBooking(booking, now);
    await this.outboxMessageRepository.storeOutboxMessages(
      booking.getMessages(),
    );

    return booking;
  }
}
