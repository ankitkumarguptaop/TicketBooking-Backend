import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

export interface UserAccountResponse {
  uuid: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  email_verified: boolean;
  phone_verified: boolean;
  created_at: Date;
}

/** What the not-yet-signed-in verification screens may see. */
export interface VerificationStatusResponse {
  email: string;
  phone: string;
  email_verified: boolean;
  phone_verified: boolean;
}

export interface AdminResponse {
  uuid: string;
  email: string;
  full_name: string;
  phone: string;
  role: UserRole;
  admin_since: Date | null;
}
