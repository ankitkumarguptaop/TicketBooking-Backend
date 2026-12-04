import { Injectable, Logger } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { CancelBookingForShowBody } from './cancel-booking-for-show.interface';

/**
 * Show-cancellation saga, step 3: settles ONE booking
 * (Booking.cancelForShow: release the hold, or cancel with a full refund,
 * or top up an earlier partial refund) and withdraws its seats.
 * BookingCancelled / BookingRefundIncreased go to the outbox for payment
 * and notification.
 *
 * A payment or hold expiry touching the same booking at the same time
 * makes one of the two saves fail on the version column; this message is
 * then retried and cancelForShow sees the new status.
 */
@Injectable()
export class CancelBookingForShowProcessor {
  private readonly logger = new Logger(CancelBookingForShowProcessor.name);

  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly inboxMessageRepository: BookingManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<CancelBookingForShowBody>): Promise<void> {
    const { booking_uuid, show_uuid, reason } = message.body;
    const now = new Date();

    const booking = await this.bookingRepository.findByUuid(booking_uuid);
    if (booking) {
      booking.cancelForShow(now, reason ?? null);

      await this.bookingRepository.save(booking);
      await this.showSeatRepository.withdrawForBooking(booking, now);
      await this.outboxMessageRepository.storeOutboxMessages(
        booking.getMessages(),
      );
    } else {
      this.logger.warn(`Booking ${booking_uuid} not found, nothing to settle`);
    }

    // A hold that expired or was released after sales stopped gave its
    // seats back as available: withdraw them too.
    await this.showSeatRepository.withdrawAvailable(show_uuid, now);

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
