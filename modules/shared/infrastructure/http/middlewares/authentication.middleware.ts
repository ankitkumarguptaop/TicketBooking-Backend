import { Inject, Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import {
  ACCESS_TOKEN_AUTHENTICATOR,
  type AccessTokenAuthenticator,
} from 'modules/shared/domain/authentication/access-token-authenticator';
import { ACCESS_TOKEN_COOKIE } from '../cookies/access-token-cookie';

/**
 * Runs for every route. When the request carries a valid access token
 * (httpOnly cookie, or "Authorization: Bearer" for API clients) it sets
 * req.user. It never rejects: public routes (login, movie list, seat map)
 * need no token. Routes that do need one use AuthenticationGuard.
 */
@Injectable()
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(
    @Inject(ACCESS_TOKEN_AUTHENTICATOR)
    private readonly accessTokenAuthenticator: AccessTokenAuthenticator,
  ) {}

  async use(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const token = this.extractToken(req);

    if (token) {
      const user = await this.accessTokenAuthenticator.authenticate(token);
      if (user) req.user = user;
    }

    next();
  }

  private extractToken(req: Request): string | null {
    const fromCookie = (req.cookies as Record<string, unknown> | undefined)?.[
      ACCESS_TOKEN_COOKIE
    ];
    if (typeof fromCookie === 'string' && fromCookie) return fromCookie;

    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) return null;

    return header.slice('Bearer '.length).trim() || null;
  }
}
