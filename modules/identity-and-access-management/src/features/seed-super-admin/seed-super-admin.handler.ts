import { Inject, Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { UserAccount } from '../../domain/user-account/user-account';
import { Email } from '../../domain/user-account/value-objects/email';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from '../../domain/security/interfaces/password-hasher.interface';

export class SeedSuperAdminCommand {
  constructor(
    public readonly email: string,
    public readonly password: string,
    public readonly full_name: string,
    public readonly phone: string,
  ) {}
}

export type SeedSuperAdminResult =
  { outcome: 'created'; user_uuid: string } | { outcome: 'already_exists' };

/** Idempotent: a second run (or a second deploy) changes nothing. ADR 006. */
@Injectable()
export class SeedSuperAdminHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasher,
  ) {}

  @Transactional()
  async handle(command: SeedSuperAdminCommand): Promise<SeedSuperAdminResult> {
    if (await this.userAccountRepository.existsWithRole(UserRole.SUPER_ADMIN)) {
      return { outcome: 'already_exists' };
    }

    const email = Email.create(command.email).value;
    if (await this.userAccountRepository.existsByEmail(email)) {
      throw new Error(
        `${email} already belongs to an ordinary account. Use a different ` +
          'SUPER_ADMIN_EMAIL; existing accounts are never promoted by the seed.',
      );
    }

    const userAccount = UserAccount.createSuperAdmin({
      email,
      password_hash: await this.passwordHasher.hash(command.password),
      full_name: command.full_name,
      phone: command.phone,
      now: new Date(),
    });

    await this.userAccountRepository.save(userAccount);
    await this.outboxMessageRepository.storeOutboxMessages(
      userAccount.getMessages(),
    );

    return { outcome: 'created', user_uuid: userAccount.uuid };
  }
}
