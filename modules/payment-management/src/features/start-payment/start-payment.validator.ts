import { IsUUID } from 'class-validator';

export class StartPaymentValidator {
  /** The amount is never taken from the client: it comes from the booking. */
  @IsUUID()
  booking_uuid: string;
}
