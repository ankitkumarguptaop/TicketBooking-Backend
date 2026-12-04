import { Injectable, NotImplementedException } from '@nestjs/common';
import { SignUpForAdminAccessCommand } from './sign-up-for-admin-access.command';

/**
 * TODO(developer): public admin sign-up (docs/openapi.yaml,
 * POST /admin-access-requests/sign-up; REQUIREMENTS F1).
 * Creates the account (no phone; password >= 12) and a PENDING
 * AdminAccessRequest whose reason names the organisation. The account
 * cannot sign in to the admin panel until a super admin approves.
 * Open design points for you (and ADR 006):
 *  - two aggregates: UserAccount here, then the request from a handler of
 *    UserAccountRegistered (one aggregate per transaction, ADR 005)?
 *  - phone is required on UserAccount today;
 *  - email verification before or after approval?
 */
@Injectable()
export class SignUpForAdminAccessHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: SignUpForAdminAccessCommand): Promise<void> {
    throw new NotImplementedException(
      'sign-up-for-admin-access: not written yet',
    );
  }
}
