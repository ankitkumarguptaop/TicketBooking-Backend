import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { VerificationStatusResponse } from '../responses/user-account.response';

export class VerificationStatusTransformer extends Transformer<
  UserAccount,
  VerificationStatusResponse
> {
  transform(userAccount: UserAccount): VerificationStatusResponse {
    return {
      email: userAccount.email,
      phone: userAccount.phone,
      email_verified: userAccount.email_verified_at !== null,
      phone_verified: userAccount.phone_verified_at !== null,
    };
  }
}
