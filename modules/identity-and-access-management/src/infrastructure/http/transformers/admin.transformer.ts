import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { AdminResponse } from '../responses/user-account.response';

export class AdminTransformer extends Transformer<UserAccount, AdminResponse> {
  constructor(private readonly admin_since: Map<string, Date>) {
    super();
  }

  transform(userAccount: UserAccount): AdminResponse {
    return {
      uuid: userAccount.uuid,
      email: userAccount.email,
      full_name: userAccount.full_name,
      phone: userAccount.phone,
      role: userAccount.role,
      admin_since: this.admin_since.get(userAccount.uuid) ?? null,
    };
  }
}
