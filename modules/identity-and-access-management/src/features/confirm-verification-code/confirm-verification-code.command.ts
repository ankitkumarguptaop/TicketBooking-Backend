import { ContactChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import { ConfirmVerificationCodeValidator } from './confirm-verification-code.validator';

export class ConfirmVerificationCodeCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly channel: ContactChannel,
    public readonly payload: ConfirmVerificationCodeValidator,
  ) {}
}
