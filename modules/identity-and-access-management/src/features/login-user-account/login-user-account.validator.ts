import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class LoginUserAccountValidator {
  @IsEmail()
  @MaxLength(320)
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password: string;

  /** Shown in "your sessions", e.g. "Chrome on my laptop". */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  device_name?: string;
}
