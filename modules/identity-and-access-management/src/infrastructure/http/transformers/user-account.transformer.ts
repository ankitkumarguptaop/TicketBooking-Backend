import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { UserAccountResponse } from '../responses/user-account.response';

export class UserAccountTransformer extends Transformer<
  UserAccount,
  UserAccountResponse
> {
  transform(userAccount: UserAccount): UserAccountResponse {
    return {
      uuid: userAccount.uuid,
      email: userAccount.email,
      full_name: userAccount.full_name,
      phone: userAccount.phone,
      role: userAccount.role,
      email_verified: userAccount.email_verified_at !== null,
      phone_verified: userAccount.phone_verified_at !== null,
      created_at: userAccount.created_at,
    };
  }
}
