import { UserAccount } from '../../user-account/user-account';

export interface SubmitAdminAccessRequestInterface {
  requester: UserAccount;
  reason: string;
  now: Date;
}
