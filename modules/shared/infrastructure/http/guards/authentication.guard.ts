import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { AuthenticationRequired } from 'modules/shared/domain/authentication/exceptions/exceptions';

/**
 * The authentication middleware sets req.user when the request carries a
 * valid access token. This guard only says "this route needs one".
 */
@Injectable()
export class AuthenticationGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<Request>();

    if (!user) throw new AuthenticationRequired();

    return true;
  }
}
