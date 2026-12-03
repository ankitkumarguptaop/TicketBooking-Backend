import { IsEmail, MaxLength } from 'class-validator';

export class RequestPasswordResetValidator {
  @IsEmail()
  @MaxLength(320)
  email: string;
}
