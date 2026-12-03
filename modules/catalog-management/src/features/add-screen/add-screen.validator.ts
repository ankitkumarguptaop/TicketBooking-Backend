import { IsString, Length } from 'class-validator';

export class AddScreenValidator {
  @IsString()
  @Length(1, 50)
  name: string;
}
