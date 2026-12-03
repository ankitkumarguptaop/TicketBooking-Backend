import { IsOptional, IsString, MaxLength } from 'class-validator';

export class RejectAdminAccessRequestValidator {
  /** Optional message to the requester, e.g. why it was rejected. */
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}
