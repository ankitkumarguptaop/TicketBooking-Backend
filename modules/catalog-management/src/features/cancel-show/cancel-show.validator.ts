import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CancelShowValidator {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;
}
