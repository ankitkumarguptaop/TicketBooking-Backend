import { Injectable, Logger } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { PaymentSucceededBody } from './settle-booking-payment.interface';

/**
 * Payment saga, booking's step: money arrived for a booking.
 * Booking.settlePayment() confirms it (seats HELD -> BOOKED, BookingConfirmed)
 * or rejects the payment (BookingRejected -> payment refunds in full).
 *
 * A hold expiry racing this message makes one of the two saves fail on the
 * version column; the message is retried and settlePayment sees the new
 * status. Runs in the consumer process, which has no Socket.IO server: seat
 * maps pick the change up on their next GET.
 */
@Injectable()
export class SettleBookingPaymentProcessor {
  private readonly logger = new Logger(SettleBookingPaymentProcessor.name);

  constructor(
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly inboxMessageRepository: BookingManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<PaymentSucceededBody>): Promise<void> {
    const body = message.body;
    const now = new Date();

    const booking = await this.bookingRepository.findByUuid(body.booking_uuid);
    if (!booking) {
      // Payment only starts for a booking it has seen through the port.
      throw new Error(
        `Booking ${body.booking_uuid} not found for payment ${body.payment_uuid}`,
      );
    }

    const show = await this.bookableShowRepository.findByUuid(
      booking.show_uuid,
    );
    const show_cancelled = show?.isCancelled() ?? false;

    booking.settlePayment(
      {
        payment_uuid: body.payment_uuid,
        amount_minor: body.amount_minor,
        currency: body.currency,
        paid_at: new Date(body.paid_at),
      },
      now,
      show_cancelled,
    );

    await this.bookingRepository.save(booking);
    await this.showSeatRepository.syncWithBooking(booking, now);
    // Sales stopped: seats given back by a released hold are withdrawn too.
    if (show_cancelled) {
      await this.showSeatRepository.withdrawAvailable(booking.show_uuid, now);
    }
    await this.outboxMessageRepository.storeOutboxMessages(
      booking.getMessages(),
    );

    this.logger.log(
      `Booking ${booking.uuid} settled payment ${body.payment_uuid}: ${booking.status}`,
    );

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
