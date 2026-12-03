import { UpdateUserDetailsValidator } from './update-user-details.validator';

export class UpdateUserDetailsCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly payload: UpdateUserDetailsValidator,
  ) {}
}
