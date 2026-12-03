import { Inject, Injectable } from '@nestjs/common';
import { SendVerificationCodeCommand } from './send-verification-code.command';
import { maskContact } from './mask-contact';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import {
  VERIFICATION_CODE_POLICY,
  VerificationCode,
} from '../../domain/verification-code/verification-code';
import {
  ContactChannel,
  VerificationChannel,
} from '../../domain/verification-code/enums/verification-channel.enum';
import {
  AlreadyVerified,
  UserAccountNotFound,
} from '../../domain/user-account/exceptions/exceptions';
import {
  OTP_CODEC,
  otpScope,
  type OtpCodec,
} from '../../domain/security/interfaces/otp-codec.interface';
import {
  EMAIL_SENDER,
  type EmailSender,
} from '../../domain/messaging/interfaces/email-sender.interface';
import {
  SMS_SENDER,
  type SmsSender,
} from '../../domain/messaging/interfaces/sms-sender.interface';
import {
  verificationEmail,
  verificationSms,
} from '../../infrastructure/messaging/verification-messages';

const TTL_MINUTES = VERIFICATION_CODE_POLICY.ttl_ms / 60_000;

export interface VerificationCodeSent {
  channel: ContactChannel;
  sent_to: string;
  expires_at: Date;
  resend_available_at: Date;
}

@Injectable()
export class SendVerificationCodeHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly verificationCodeRepository: VerificationCodeRepository,
    @Inject(OTP_CODEC) private readonly otpCodec: OtpCodec,
    @Inject(EMAIL_SENDER) private readonly emailSender: EmailSender,
    @Inject(SMS_SENDER) private readonly smsSender: SmsSender,
  ) {}

  /**
   * Deliver first, save second: if the email/SMS can't be sent, the old
   * code stays the newest one and the cooldown doesn't start.
   */
  async handle(
    command: SendVerificationCodeCommand,
  ): Promise<VerificationCodeSent> {
    const { user_uuid, channel } = command;

    const userAccount = await this.userAccountRepository.findOne({
      uuid: user_uuid,
    });
    if (!userAccount) throw new UserAccountNotFound();
    if (userAccount.isVerified(channel)) throw new AlreadyVerified(channel);

    const destination = userAccount.contactFor(channel);
    const previous = await this.verificationCodeRepository.findLatest(
      user_uuid,
      channel,
    );
    const otp = this.otpCodec.generate(otpScope(user_uuid, channel));
    const code = VerificationCode.issue(
      {
        user_uuid,
        channel,
        destination,
        code_hash: otp.hash,
        now: new Date(),
      },
      previous,
    );

    await this.deliver(channel, destination, otp.code);
    await this.verificationCodeRepository.save(code);

    return {
      channel,
      sent_to: maskContact(channel, destination),
      expires_at: code.expires_at,
      resend_available_at: code.resendAvailableAt,
    };
  }

  private deliver(
    channel: ContactChannel,
    destination: string,
    code: string,
  ): Promise<void> {
    return channel === VerificationChannel.EMAIL
      ? this.emailSender.send(verificationEmail(destination, code, TTL_MINUTES))
      : this.smsSender.send(verificationSms(destination, code, TTL_MINUTES));
  }
}
