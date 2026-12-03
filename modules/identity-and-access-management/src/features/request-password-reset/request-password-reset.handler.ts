import { Inject, Injectable, Logger } from '@nestjs/common';
import { RequestPasswordResetCommand } from './request-password-reset.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { Email } from '../../domain/user-account/value-objects/email';
import {
  VERIFICATION_CODE_POLICY,
  VerificationCode,
} from '../../domain/verification-code/verification-code';
import { VerificationChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import { VerificationResendTooSoon } from '../../domain/verification-code/exceptions/exceptions';
import {
  OTP_CODEC,
  otpScope,
  type OtpCodec,
} from '../../domain/security/interfaces/otp-codec.interface';
import {
  EMAIL_SENDER,
  type EmailSender,
} from '../../domain/messaging/interfaces/email-sender.interface';
import { passwordResetEmail } from '../../infrastructure/messaging/verification-messages';

const TTL_MINUTES = VERIFICATION_CODE_POLICY.ttl_ms / 60_000;
const CHANNEL = VerificationChannel.PASSWORD_RESET;

/**
 * Always the same answer, whether or not the email has an account, the
 * cooldown is running, or the email failed: the response must not tell a
 * stranger which addresses are registered.
 */
@Injectable()
export class RequestPasswordResetHandler {
  private readonly logger = new Logger(RequestPasswordResetHandler.name);

  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly verificationCodeRepository: VerificationCodeRepository,
    @Inject(OTP_CODEC) private readonly otpCodec: OtpCodec,
    @Inject(EMAIL_SENDER) private readonly emailSender: EmailSender,
  ) {}

  async handle(
    command: RequestPasswordResetCommand,
  ): Promise<{ resend_available_at: Date }> {
    const now = new Date();
    const answer = {
      resend_available_at: new Date(
        now.getTime() + VERIFICATION_CODE_POLICY.resend_cooldown_ms,
      ),
    };

    const userAccount = await this.userAccountRepository.findOne({
      email: Email.create(command.email).value,
    });
    if (!userAccount) return answer;

    const previous = await this.verificationCodeRepository.findLatest(
      userAccount.uuid,
      CHANNEL,
    );
    const otp = this.otpCodec.generate(otpScope(userAccount.uuid, CHANNEL));

    let code: VerificationCode;
    try {
      code = VerificationCode.issue(
        {
          user_uuid: userAccount.uuid,
          channel: CHANNEL,
          destination: userAccount.email,
          code_hash: otp.hash,
          now,
        },
        previous,
      );
    } catch (error) {
      if (error instanceof VerificationResendTooSoon) return answer;
      throw error;
    }

    try {
      await this.emailSender.send(
        passwordResetEmail(userAccount.email, otp.code, TTL_MINUTES),
      );
    } catch (error) {
      this.logger.error(
        `Password reset email failed for user ${userAccount.uuid}`,
        error,
      );
      return answer;
    }

    await this.verificationCodeRepository.save(code);
    return answer;
  }
}
