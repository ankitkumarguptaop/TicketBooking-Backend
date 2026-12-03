import { CreateBookingValidator } from './create-booking.validator';

export class CreateBookingCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly payload: CreateBookingValidator,
    /** Required by the API; the store/replay is still to be written. */
    public readonly idempotency_key: string,
  ) {}
}
