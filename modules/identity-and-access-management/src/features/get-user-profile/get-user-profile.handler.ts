import { Injectable } from '@nestjs/common';
import { GetUserProfileQuery } from './get-user-profile.query';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { UserAccountNotFound } from '../../domain/user-account/exceptions/exceptions';

@Injectable()
export class GetUserProfileHandler {
  constructor(private readonly repository: UserAccountRepository) {}

  async handle(query: GetUserProfileQuery) {
    const userAccount = await this.repository.findOne({
      uuid: query.user_uuid,
    });

    if (!userAccount) throw new UserAccountNotFound();

    return userAccount;
  }
}
