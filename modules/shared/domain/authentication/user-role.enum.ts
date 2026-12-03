/**
 * user         everyone who signs up
 * admin        manages catalog, venues, shows; granted only when the
 *              super admin approves an admin-access request
 * super_admin  exactly one, created by the seed command; approves admins
 */
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  SUPER_ADMIN = 'super_admin',
}

const RANK: Record<UserRole, number> = {
  [UserRole.USER]: 0,
  [UserRole.ADMIN]: 1,
  [UserRole.SUPER_ADMIN]: 2,
};

/** True if `role` has at least the rights of `required` (super_admin passes admin checks). */
export function roleSatisfies(role: UserRole, required: UserRole): boolean {
  return RANK[role] >= RANK[required];
}
