import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { AdminAccessRequest } from 'modules/identity-and-access-management/src/domain/admin-access-request/admin-access-request';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import {
  AdminAccessRequestResponse,
  PersonResponse,
} from '../responses/admin-access-request.response';

/**
 * Requests reference users by uuid only; the handler loads the people once
 * and passes them in, so a list is two queries, not one per row.
 */
export class AdminAccessRequestTransformer extends Transformer<
  AdminAccessRequest,
  AdminAccessRequestResponse
> {
  constructor(private readonly people: Map<string, UserAccount>) {
    super();
  }

  transform(request: AdminAccessRequest): AdminAccessRequestResponse {
    return {
      uuid: request.uuid,
      status: request.status,
      reason: request.reason,
      requested_at: request.requested_at,
      decided_at: request.decided_at,
      decision_note: request.decision_note,
      requester: this.person(request.user_uuid),
      decided_by: request.decided_by_uuid
        ? this.person(request.decided_by_uuid)
        : null,
    };
  }

  private person(uuid: string): PersonResponse | null {
    const userAccount = this.people.get(uuid);
    if (!userAccount) return null;
    return {
      uuid: userAccount.uuid,
      email: userAccount.email,
      full_name: userAccount.full_name,
    };
  }
}
