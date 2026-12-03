import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { LogoutHandler } from './logout.handler';
import { LogoutCommand } from './logout.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';

@Controller('auth')
export class LogoutController {
  constructor(
    private readonly handler: LogoutHandler,
    private readonly authCookies: AuthCookies,
  ) {}

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async handle(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    try {
      const command = new LogoutCommand(this.authCookies.readRefreshToken(req));
      await this.handler.handle(command);
    } finally {
      this.authCookies.clear(res);
    }
  }
}
