import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { CreateBookingCommand } from './create-booking.command';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Booking } from '../../domain/booking/booking';
import {
  SeatsUnavailable,
  ShowNotBookable,
  UnknownSeats,
} from '../../domain/booking/exceptions/exceptions';
import {
  SHOW_CATALOG,
  type ShowCatalog,
} from 'modules/shared/infrastructure/show-catalog/show-catalog.port';
import { SocketIoEventBus } from 'modules/shared/infrastructure/websocket/socket-io-event-bus';

/**
 * Holds the chosen seats for 10 minutes.
 *
 * No "are they free?" read here on purpose: the conditional UPDATE in
 * ShowSeatRepository.holdForBooking() is the check, and a read-then-write
 * would race with other buyers anyway. Fewer rows held than asked for ->
 * SeatsUnavailable -> the whole transaction (booking row included) rolls back.
 */
@Injectable()
export class CreateBookingHandler {
  constructor(
    @Inject(SHOW_CATALOG) private readonly showCatalog: ShowCatalog,
    private readonly bookingRepository: BookingRepository,
    private readonly showSeatRepository: ShowSeatRepository,
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly outboxMessageRepository: BookingManagementOutboxMessageRepository,
    private readonly socketIoEventBus: SocketIoEventBus,
  ) {}

  async handle(command: CreateBookingCommand): Promise<Booking> {
    const { booking, replaced } = await this.hold(command);

    // After the commit: viewers never see a change that was rolled back.
    await this.socketIoEventBus.publishAll([
      ...replaced.flatMap((previous) => previous.getSocketEvents()),
      ...booking.getSocketEvents(),
    ]);

    return booking;
  }

  @Transactional()
  private async hold(command: CreateBookingCommand) {
    const { user_uuid } = command;
    const { show_uuid, show_seat_uuids } = command.payload;
    const now = new Date();

    // booking's own copy decides first: cancelled (or started) -> no sale,
    // even before catalog's read side or a late ShowScheduled says otherwise.
    const bookable = await this.bookableShowRepository.findByUuid(show_uuid);
    bookable?.assertBookable(now);

    // Ticket details (movie title, theatre, ...) still come from the catalog port.
    const show = await this.showCatalog.findShowForBooking(show_uuid);
    if (!show || !show.is_scheduled) throw new ShowNotBookable();

    await this.showSeatRepository.ensureForShow(show.show_uuid, show.seats);
    const seats = await this.showSeatRepository.findByUuids(
      show.show_uuid,
      show_seat_uuids,
    );
    if (seats.length !== show_seat_uuids.length) throw new UnknownSeats();

    // Going back to the seat map and booking again replaces the old hold,
    // so the user isn't blocked by their own seats.
    const replaced = await this.bookingRepository.findPendingForUserAndShow(
      user_uuid,
      show.show_uuid,
    );
    replaced.forEach((previous) => previous.abandon(now));
    await this.bookingRepository.save(replaced);
    for (const previous of replaced) {
      await this.showSeatRepository.syncWithBooking(previous, now);
    }

    const booking = Booking.create({
      user_uuid,
      show: {
        show_uuid: show.show_uuid,
        show_starts_at: show.starts_at,
        movie_uuid: show.movie_uuid,
        movie_title: show.movie_title,
        movie_poster_url: show.movie_poster_url,
        movie_language: show.movie_language,
        movie_certificate: show.movie_certificate,
        theatre_name: show.theatre_name,
        screen_name: show.screen_name,
      },
      seats: seats.map((seat) => ({
        show_seat_uuid: seat.uuid,
        seat_uuid: seat.seat_uuid,
        row_label: seat.row_label,
        seat_number: seat.seat_number,
        category: seat.category,
        price_amount_minor: seat.price_amount_minor,
      })),
      currency: seats[0]?.currency.trim() ?? 'INR',
      now,
    });

    await this.bookingRepository.save(booking);

    const held = await this.showSeatRepository.holdForBooking(booking, now);
    if (held !== show_seat_uuids.length) throw new SeatsUnavailable();

    await this.outboxMessageRepository.storeOutboxMessages([
      ...replaced.flatMap((previous) => previous.getMessages()),
      ...booking.getMessages(),
    ]);

    return { booking, replaced };
  }
}
