import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class UpdateUserDetailsValidator {
  @IsOptional()
  @IsString()
  @Length(1, 100)
  full_name?: string;

  @IsOptional()
  @Matches(/^\+?[0-9]{10,15}$/, {
    message: 'phone must be an optional + and 10-15 digits',
  })
  phone?: string;
}
