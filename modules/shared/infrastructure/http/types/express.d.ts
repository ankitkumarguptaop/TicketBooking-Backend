import type { AuthenticatedUser as User } from 'modules/shared/domain/authentication/authenticated-user.interface';

export type AuthenticatedUser = User;

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
