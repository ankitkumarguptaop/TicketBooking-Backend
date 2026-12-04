import { SignUpForAdminAccessValidator } from './sign-up-for-admin-access.validator';

export class SignUpForAdminAccessCommand {
  constructor(public readonly payload: SignUpForAdminAccessValidator) {}
}
