import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { RegisterUserAccountCommand } from './register-user-account.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { UserAccount } from '../../domain/user-account/user-account';
import { Email } from '../../domain/user-account/value-objects/email';
import { EmailAlreadyRegistered } from '../../domain/user-account/exceptions/exceptions';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/security/interfaces/password-hasher.interface';

@Injectable()
export class RegisterUserAccountHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  @Transactional()
  async handle(command: RegisterUserAccountCommand): Promise<UserAccount> {
    const { email, password, full_name, phone } = command.payload;

    if (
      await this.userAccountRepository.existsByEmail(Email.create(email).value)
    ) {
      throw new EmailAlreadyRegistered();
    }

    const userAccount = UserAccount.register({
      email,
      password_hash: await this.passwordHasher.hash(password),
      full_name,
      phone,
      now: new Date(),
    });

    await this.userAccountRepository.save(userAccount);

    await this.outboxMessageRepository.storeOutboxMessages(
      userAccount.getMessages(),
    );

    return userAccount;
  }
}
