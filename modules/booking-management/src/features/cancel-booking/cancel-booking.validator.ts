import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CancelBookingValidator {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;
}
