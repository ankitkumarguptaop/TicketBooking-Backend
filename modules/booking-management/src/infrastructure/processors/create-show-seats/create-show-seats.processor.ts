import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import type { EventPayload } from 'modules/shared/infrastructure/message-bus/rabbitmq/rabbitmq.interface';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { BookableShow } from '../../../domain/bookable-show/bookable-show';
import { ShowSeatSeed } from '../../../domain/show-seat/interfaces/show-seat';
import { CreateShowSeatsBody } from './create-show-seats.interface';

/**
 * Reacts to ticket-booking.show_scheduled: records the show as on sale and
 * creates its show_seat rows from the snapshot in the event, so booking
 * never asks catalog for them. One transaction; the inbox row makes a
 * redelivered message a no-op (InboxMessageHandler skips it).
 *
 * If ShowCancelled was handled first (messages can arrive out of order),
 * the show is already cancelled here and no seats are put on sale.
 */
@Injectable()
export class CreateShowSeatsProcessor {
  constructor(
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly inboxMessageRepository: BookingManagementInboxMessageRepository,
  ) {}

  getHandlerName(): string {
    return this.constructor.name;
  }

  @Transactional()
  async handle(message: EventPayload<CreateShowSeatsBody>): Promise<void> {
    const body = message.body;
    const now = new Date();

    let show = await this.bookableShowRepository.findByUuid(body.show_uuid);
    if (!show) {
      show = BookableShow.onSale({
        show_uuid: body.show_uuid,
        screen_uuid: body.screen_uuid,
        starts_at: new Date(body.starts_at),
        ends_at: new Date(body.ends_at),
        now,
      });
      await this.bookableShowRepository.save(show);
    }

    if (!show.isCancelled()) {
      await this.showSeatRepository.ensureForShow(
        body.show_uuid,
        toSeeds(body),
      );
    }

    await this.inboxMessageRepository.storeInboxMessage({
      message_id: message.messageId,
      handler_name: this.getHandlerName(),
    });
  }
}

/**
 * Each seat with the price of its category. A seat without one is not sold.
 * A message from before the snapshot existed has no seats: nothing is put
 * on sale here and the seat map falls back to the catalog port.
 */
function toSeeds(body: CreateShowSeatsBody): ShowSeatSeed[] {
  const priceByCategory = new Map(
    (body.prices ?? []).map((price) => [price.category, price.amount_minor]),
  );

  return (body.seats ?? []).flatMap((seat) => {
    const price = priceByCategory.get(seat.category);
    return price === undefined
      ? []
      : [
          {
            seat_uuid: seat.seat_uuid,
            row: seat.row,
            number: seat.number,
            category: seat.category,
            grid_row: seat.grid_row,
            grid_col: seat.grid_col,
            price_amount_minor: price,
            currency: body.currency,
          },
        ];
  });
}
