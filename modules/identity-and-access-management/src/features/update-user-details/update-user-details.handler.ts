import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { UpdateUserDetailsCommand } from './update-user-details.command';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { UserAccountNotFound } from '../../domain/user-account/exceptions/exceptions';

@Injectable()
export class UpdateUserDetailsHandler {
  constructor(private readonly repository: UserAccountRepository) {}

  @Transactional()
  async handle(command: UpdateUserDetailsCommand) {
    const userAccount = await this.repository.findOne({
      uuid: command.user_uuid,
    });
    if (!userAccount) throw new UserAccountNotFound();

    userAccount.updateDetails({
      full_name: command.payload.full_name,
      phone: command.payload.phone,
    });

    await this.repository.save(userAccount);

    return userAccount;
  }
}
