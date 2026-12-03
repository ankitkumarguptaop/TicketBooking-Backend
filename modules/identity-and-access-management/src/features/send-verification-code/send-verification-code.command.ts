import { ContactChannel } from '../../domain/verification-code/enums/verification-channel.enum';

export class SendVerificationCodeCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly channel: ContactChannel,
  ) {}
}
