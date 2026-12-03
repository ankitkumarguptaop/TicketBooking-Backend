import { IsString, Length } from 'class-validator';

export class AddTheatreValidator {
  @IsString()
  @Length(1, 120)
  name: string;

  @IsString()
  @Length(1, 80)
  city: string;

  @IsString()
  @Length(1, 300)
  address: string;
}
