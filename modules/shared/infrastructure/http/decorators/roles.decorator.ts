import { SetMetadata } from '@nestjs/common';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

export const ROLES_KEY = 'roles';

/** Minimum role for a route. Higher roles pass too (see roleSatisfies). */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
