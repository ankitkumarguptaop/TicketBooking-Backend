import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class ChangePasswordValidator {
  @Matches(/^[0-9]{6}$/, { message: 'code must be 6 digits' })
  code: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  new_password: string;
}

export class ResetPasswordValidator extends ChangePasswordValidator {
  @IsEmail()
  @MaxLength(320)
  email: string;
}
