import { IsEmail, IsString, Length, MaxLength } from 'class-validator';

/** Admin panel "Request admin access" (Figma "Admin / 09 Sign up"). Public. */
export class SignUpForAdminAccessValidator {
  @IsString()
  @Length(1, 100)
  full_name: string;

  @IsEmail()
  @MaxLength(320)
  email: string;

  /** Theatre or organisation the requester works for; shown to the super admin. */
  @IsString()
  @Length(2, 100)
  organisation: string;

  /** Admins get a longer minimum than customers (8). */
  @IsString()
  @Length(12, 72)
  password: string;
}
