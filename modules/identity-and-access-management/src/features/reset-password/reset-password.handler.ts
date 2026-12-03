import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { ResetPasswordCommand } from './reset-password.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { Email } from '../../domain/user-account/value-objects/email';
import { VerificationChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import { NoVerificationCode } from '../../domain/verification-code/exceptions/exceptions';
import { SessionRevocationReason } from '../../domain/auth-session/enums/session-revocation-reason.enum';
import {
  OTP_CODEC,
  otpScope,
  type OtpCodec,
} from '../../domain/security/interfaces/otp-codec.interface';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/security/interfaces/password-hasher.interface';

const CHANNEL = VerificationChannel.PASSWORD_RESET;

@Injectable()
export class ResetPasswordHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly verificationCodeRepository: VerificationCodeRepository,
    private readonly authSessionRepository: AuthSessionRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(OTP_CODEC) private readonly otpCodec: OtpCodec,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * Unknown email and "no code sent" give the same error. Every other
   * session is revoked in the same transaction as the new password, so a
   * stolen session can't outlive the reset.
   */
  @Transactional()
  async handle(command: ResetPasswordCommand): Promise<void> {
    const userAccount = await this.userAccountRepository.findOne({
      email: Email.create(command.email).value,
    });
    const code = userAccount
      ? await this.verificationCodeRepository.findLatest(
          userAccount.uuid,
          CHANNEL,
        )
      : null;
    if (!userAccount || !code) throw new NoVerificationCode();

    const now = new Date();
    try {
      code.verify(
        this.otpCodec.hash(otpScope(userAccount.uuid, CHANNEL), command.code),
        userAccount.email,
        now,
      );
    } finally {
      await this.verificationCodeRepository.save(code);
    }

    userAccount.resetPassword(
      await this.passwordHasher.hash(command.new_password),
      now,
    );

    const sessions = (
      await this.authSessionRepository.findActiveByUserUuid(
        userAccount.uuid,
        now,
      )
    ).filter((session) => session.uuid !== command.keep_session_uuid);
    sessions.forEach((session) =>
      session.revoke(SessionRevocationReason.PASSWORD_RESET, now),
    );

    await this.userAccountRepository.save(userAccount);
    await this.authSessionRepository.save(sessions);
    await this.outboxMessageRepository.storeOutboxMessages([
      ...userAccount.getMessages(),
      ...sessions.flatMap((session) => session.getMessages()),
    ]);
  }
}
