import { IsString, Length } from 'class-validator';

export class SubmitAdminAccessRequestValidator {
  /** Why this user needs admin rights; read by the super admin. */
  @IsString()
  @Length(10, 500)
  reason: string;
}
