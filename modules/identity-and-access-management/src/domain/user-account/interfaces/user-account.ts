export interface RegisterUserAccountInterface {
  email: string;
  password_hash: string;
  full_name: string;
  phone: string;
  now: Date;
}

export type CreateSuperAdminInterface = RegisterUserAccountInterface;

/** Fields a user may change about themselves. Omitted = unchanged. */
export interface UserAccountDetailsChanges {
  full_name?: string;
  phone?: string;
}
