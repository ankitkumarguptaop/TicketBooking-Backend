import { IsEmail, IsString, Length, Matches, MaxLength } from 'class-validator';

export class RegisterUserAccountValidator {
  @IsEmail()
  @MaxLength(320)
  email: string;

  /** argon2 accepts more, but bcrypt-era clients cap at 72; keep one rule. */
  @IsString()
  @Length(8, 72)
  password: string;

  @IsString()
  @Length(1, 100)
  full_name: string;

  @Matches(/^\+?[0-9]{10,15}$/, {
    message: 'phone must be an optional + and 10-15 digits',
  })
  phone: string;
}
