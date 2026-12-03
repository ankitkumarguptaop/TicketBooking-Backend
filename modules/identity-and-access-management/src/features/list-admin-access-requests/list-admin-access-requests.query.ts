import { AdminAccessRequestStatus } from '../../domain/admin-access-request/enums/admin-access-request-status.enum';

export class ListAdminAccessRequestsQuery {
  constructor(
    public readonly status?: AdminAccessRequestStatus,
    /** Only this user's requests ("mine"). */
    public readonly user_uuid?: string,
  ) {}
}
