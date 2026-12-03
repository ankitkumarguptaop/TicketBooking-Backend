import { UserRole } from './user-role.enum';

export interface AuthenticatedUser {
  user_uuid: string;
  email: string;
  role: UserRole;
  session_uuid: string;
}
