import { ListMyBookingsQueryParams } from './list-my-bookings.validator';

export class ListMyBookingsQuery {
  constructor(
    public readonly user_uuid: string,
    public readonly params: ListMyBookingsQueryParams,
  ) {}
}
