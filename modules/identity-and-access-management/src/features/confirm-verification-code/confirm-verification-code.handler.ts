import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { ConfirmVerificationCodeCommand } from './confirm-verification-code.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { VerificationCodeRepository } from '../../infrastructure/repositories/verification-code.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { UserAccount } from '../../domain/user-account/user-account';
import { UserAccountNotFound } from '../../domain/user-account/exceptions/exceptions';
import { NoVerificationCode } from '../../domain/verification-code/exceptions/exceptions';
import {
  OTP_CODEC,
  otpScope,
  type OtpCodec,
} from '../../domain/security/interfaces/otp-codec.interface';

@Injectable()
export class ConfirmVerificationCodeHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly verificationCodeRepository: VerificationCodeRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(OTP_CODEC) private readonly otpCodec: OtpCodec,
  ) {}

  /**
   * Idempotent: an already verified contact just returns the account.
   * The code is saved in `finally`, so a wrong guess still uses an attempt.
   */
  @Transactional()
  async handle(command: ConfirmVerificationCodeCommand): Promise<UserAccount> {
    const { user_uuid, channel } = command;

    const userAccount = await this.userAccountRepository.findOne({
      uuid: user_uuid,
    });
    if (!userAccount) throw new UserAccountNotFound();
    if (userAccount.isVerified(channel)) return userAccount;

    const code = await this.verificationCodeRepository.findLatest(
      user_uuid,
      channel,
    );
    if (!code) throw new NoVerificationCode();

    const now = new Date();
    try {
      code.verify(
        this.otpCodec.hash(otpScope(user_uuid, channel), command.payload.code),
        userAccount.contactFor(channel),
        now,
      );
    } finally {
      await this.verificationCodeRepository.save(code);
    }

    userAccount.markVerified(channel, now);

    await this.userAccountRepository.save(userAccount);
    await this.outboxMessageRepository.storeOutboxMessages(
      userAccount.getMessages(),
    );

    return userAccount;
  }
}
