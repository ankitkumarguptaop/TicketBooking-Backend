import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { BookableShow } from '../../../domain/bookable-show/bookable-show';
import { StopShowSalesBody } from './stop-show-sales.interface';

/**
 * Show-cancellation saga, step 2 (reacts to ticket-booking.show_cancelled).
 * One transaction:
 *   1. the show stops being on sale (create-booking / pay check it)
 *   2. every free seat is withdrawn, so no new hold can succeed
 *   3. the bookings to settle are read AFTER step 2: a hold that committed
 *      before it is found here, a later one fails on the withdrawn seat
 *   4. one CancelBookingForShow command per booking goes to the outbox
 * Each booking is then settled in its own transaction
 * (CancelBookingForShowProcessor), so one failure retries only that booking.
 */
@Injectable()
export class StopShowSalesProcessor {
  constructor(
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly bookingRepository: BookingRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly inboxMessageRepository: BookingManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<StopShowSalesBody>): Promise<void> {
    const body = message.body;
    const now = new Date();

    // ShowCancelled can overtake ShowScheduled: record the show anyway, as
    // cancelled, so the late ShowScheduled puts nothing on sale.
    const show =
      (await this.bookableShowRepository.findByUuid(body.show_uuid)) ??
      BookableShow.onSale({
        show_uuid: body.show_uuid,
        screen_uuid: body.screen_uuid,
        starts_at: new Date(body.starts_at),
        ends_at: new Date(body.ends_at),
        now,
      });

    if (!show.isCancelled()) {
      await this.showSeatRepository.withdrawAvailable(show.uuid, now);
      const booking_uuids =
        await this.bookingRepository.findUuidsToSettleForShow(show.uuid);

      show.cancel(now, body.reason ?? null, booking_uuids);

      await this.bookableShowRepository.save(show);
      await this.outboxMessageRepository.storeOutboxMessages(
        show.getMessages(),
      );
    }

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}
