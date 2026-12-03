import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import {
  roleSatisfies,
  UserRole,
} from 'modules/shared/domain/authentication/user-role.enum';
import {
  AuthenticationRequired,
  InsufficientRole,
} from 'modules/shared/domain/authentication/exceptions/exceptions';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[] | undefined>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required?.length) return true;

    const { user } = context.switchToHttp().getRequest<Request>();

    if (!user) throw new AuthenticationRequired();

    if (!required.some((role) => roleSatisfies(user.role, role))) {
      throw new InsufficientRole();
    }

    return true;
  }
}
