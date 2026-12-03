import { CancelBookingValidator } from './cancel-booking.validator';

export class CancelBookingCommand {
  constructor(
    public readonly booking_uuid: string,
    public readonly user_uuid: string,
    public readonly payload: CancelBookingValidator,
  ) {}
}
