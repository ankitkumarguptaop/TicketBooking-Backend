import { RejectAdminAccessRequestValidator } from './reject-admin-access-request.validator';

export class RejectAdminAccessRequestCommand {
  constructor(
    public readonly request_uuid: string,
    public readonly super_admin_uuid: string,
    public readonly payload: RejectAdminAccessRequestValidator,
  ) {}
}
