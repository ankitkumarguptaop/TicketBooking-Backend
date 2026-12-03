import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsUUID,
} from 'class-validator';

export class CreateBookingValidator {
  @IsUUID()
  show_uuid: string;

  /**
   * Input shape only. "At most 10 seats per booking" is still Booking's
   * rule: the aggregate refuses it too, whoever calls it.
   */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsUUID('all', { each: true })
  show_seat_uuids: string[];
}
