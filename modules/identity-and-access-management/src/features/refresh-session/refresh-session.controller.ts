import {
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { RefreshSessionHandler } from './refresh-session.handler';
import { RefreshSessionCommand } from './refresh-session.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';

@Controller('auth')
export class RefreshSessionController {
  constructor(
    private readonly handler: RefreshSessionHandler,
    private readonly authCookies: AuthCookies,
  ) {}

  /** Any failure clears both cookies: the client must sign in again. */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  public async handle(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    try {
      const command = new RefreshSessionCommand(
        this.authCookies.readRefreshToken(req),
      );
      const tokens = await this.handler.handle(command);

      this.authCookies.set(res, tokens);
      return { access_token_expires_at: tokens.access_token_expires_at };
    } catch (error) {
      this.authCookies.clear(res);
      throw error;
    }
  }
}
