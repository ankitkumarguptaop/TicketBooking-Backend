import { IsOptional, IsString, Length } from 'class-validator';

export class UpdateTheatreValidator {
  @IsOptional()
  @IsString()
  @Length(1, 120)
  name?: string;

  @IsOptional()
  @IsString()
  @Length(1, 80)
  city?: string;

  @IsOptional()
  @IsString()
  @Length(1, 300)
  address?: string;
}
