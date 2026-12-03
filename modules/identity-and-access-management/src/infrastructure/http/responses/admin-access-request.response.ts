import { AdminAccessRequestStatus } from 'modules/identity-and-access-management/src/domain/admin-access-request/enums/admin-access-request-status.enum';

export interface PersonResponse {
  uuid: string;
  email: string;
  full_name: string;
}

export interface AdminAccessRequestResponse {
  uuid: string;
  status: AdminAccessRequestStatus;
  reason: string;
  requested_at: Date;
  decided_at: Date | null;
  decision_note: string | null;
  requester: PersonResponse | null;
  decided_by: PersonResponse | null;
}
