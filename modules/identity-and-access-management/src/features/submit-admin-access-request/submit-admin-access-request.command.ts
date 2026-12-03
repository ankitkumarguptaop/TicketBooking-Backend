import { SubmitAdminAccessRequestValidator } from './submit-admin-access-request.validator';

export class SubmitAdminAccessRequestCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly payload: SubmitAdminAccessRequestValidator,
  ) {}
}
