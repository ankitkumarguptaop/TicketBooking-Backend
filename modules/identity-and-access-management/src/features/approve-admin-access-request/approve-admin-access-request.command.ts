import { ApproveAdminAccessRequestValidator } from './approve-admin-access-request.validator';

export class ApproveAdminAccessRequestCommand {
  constructor(
    public readonly request_uuid: string,
    public readonly super_admin_uuid: string,
    public readonly payload: ApproveAdminAccessRequestValidator,
  ) {}
}
