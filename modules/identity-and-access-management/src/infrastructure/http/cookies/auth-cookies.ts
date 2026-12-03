import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CookieOptions, Request, Response } from 'express';
import { ACCESS_TOKEN_COOKIE } from 'modules/shared/infrastructure/http/cookies/access-token-cookie';
import { AuthTokens } from '../../../domain/security/interfaces/auth-tokens.interface';
import { IssuedVerificationToken } from '../../../domain/security/interfaces/verification-token.interface';

export const REFRESH_TOKEN_COOKIE = 'refresh_token';
/** The refresh token only travels to /auth/* (refresh, logout). */
const REFRESH_COOKIE_PATH = '/auth';
export const VERIFICATION_TOKEN_COOKIE = 'verification_token';
const VERIFICATION_COOKIE_PATH = '/auth/verification';

/**
 * Every auth cookie is httpOnly (JS, and so XSS, can't read it). The access
 * cookie lives as long as the refresh token, so an expired access token is
 * still sent and the client knows to call /auth/refresh.
 */
@Injectable()
export class AuthCookies {
  private readonly secure: boolean;
  private readonly domain: string | undefined;

  constructor(configService: ConfigService) {
    this.secure = configService.get<string>('COOKIE_SECURE') !== 'false';
    this.domain = configService.get<string>('COOKIE_DOMAIN') || undefined;
  }

  set(res: Response, tokens: AuthTokens, now = new Date()): void {
    const max_age = Math.max(
      0,
      tokens.refresh_token_expires_at.getTime() - now.getTime(),
    );
    res.cookie(ACCESS_TOKEN_COOKIE, tokens.access_token, {
      ...this.accessOptions(),
      maxAge: max_age,
    });
    res.cookie(REFRESH_TOKEN_COOKIE, tokens.refresh_token, {
      ...this.refreshOptions(),
      maxAge: max_age,
    });
  }

  clear(res: Response): void {
    res.clearCookie(ACCESS_TOKEN_COOKIE, this.accessOptions());
    res.clearCookie(REFRESH_TOKEN_COOKIE, this.refreshOptions());
  }

  setVerification(
    res: Response,
    issued: IssuedVerificationToken,
    now = new Date(),
  ): void {
    res.cookie(VERIFICATION_TOKEN_COOKIE, issued.token, {
      ...this.verificationOptions(),
      maxAge: Math.max(0, issued.expires_at.getTime() - now.getTime()),
    });
  }

  clearVerification(res: Response): void {
    res.clearCookie(VERIFICATION_TOKEN_COOKIE, this.verificationOptions());
  }

  readVerificationToken(req: Request): unknown {
    return (req.cookies as Record<string, unknown> | undefined)?.[
      VERIFICATION_TOKEN_COOKIE
    ];
  }

  readRefreshToken(req: Request): unknown {
    return (req.cookies as Record<string, unknown> | undefined)?.[
      REFRESH_TOKEN_COOKIE
    ];
  }

  private accessOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.secure,
      sameSite: 'lax', // not sent on cross-site POST/PUT/DELETE -> CSRF-safe for mutations
      path: '/',
      domain: this.domain,
    };
  }

  private refreshOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.secure,
      sameSite: 'strict', // never sent from another site, not even on links
      path: REFRESH_COOKIE_PATH,
      domain: this.domain,
    };
  }

  private verificationOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.secure,
      sameSite: 'strict',
      path: VERIFICATION_COOKIE_PATH,
      domain: this.domain,
    };
  }
}
