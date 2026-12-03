import { Injectable } from '@nestjs/common';
import { GetBookingQuery } from './get-booking.query';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { BookingNotFound } from '../../domain/booking/exceptions/exceptions';

@Injectable()
export class GetBookingHandler {
  constructor(private readonly repository: BookingRepository) {}

  /** Scoped to the owner: someone else's booking reads as "not found". */
  async handle(query: GetBookingQuery) {
    const booking = await this.repository.findByUuid(query.booking_uuid);

    if (!booking?.belongsTo(query.user_uuid)) throw new BookingNotFound();

    return booking;
  }
}
