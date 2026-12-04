import { Injectable } from '@nestjs/common';
import { GetShowCancellationQuery } from './get-show-cancellation.query';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowCancellationNotFound } from '../../domain/booking/exceptions/exceptions';
import { BookableShow } from '../../domain/bookable-show/bookable-show';

export interface ShowCancellationProgress {
  show: BookableShow;
  remaining_bookings: number;
}

/**
 * How far the show-cancellation saga got: bookings it had to settle vs.
 * bookings still waiting (pending, confirmed, or partly refunded). Counted
 * live, so there is no shared counter for 300 processors to fight over.
 */
@Injectable()
export class GetShowCancellationHandler {
  constructor(
    private readonly bookableShowRepository: BookableShowRepository,
    private readonly bookingRepository: BookingRepository,
  ) {}

  async handle(
    query: GetShowCancellationQuery,
  ): Promise<ShowCancellationProgress> {
    const show = await this.bookableShowRepository.findByUuid(query.show_uuid);
    if (!show?.isCancelled()) throw new ShowCancellationNotFound();

    const remaining = await this.bookingRepository.findUuidsToSettleForShow(
      show.uuid,
    );
    return { show, remaining_bookings: remaining.length };
  }
}
