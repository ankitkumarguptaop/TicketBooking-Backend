import { VerificationChannel } from '../enums/verification-channel.enum';

export interface IssueVerificationCodeInterface {
  user_uuid: string;
  channel: VerificationChannel;
  destination: string;
  code_hash: string;
  now: Date;
}
