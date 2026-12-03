import { Injectable } from '@nestjs/common';
import { ListMyBookingsQuery } from './list-my-bookings.query';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';

@Injectable()
export class ListMyBookingsHandler {
  constructor(private readonly repository: BookingRepository) {}

  async handle(query: ListMyBookingsQuery) {
    const { status, scope, page, limit } = query.params;

    return this.repository.search({
      user_uuid: query.user_uuid,
      status,
      scope,
      now: new Date(),
      page,
      limit,
    });
  }
}
