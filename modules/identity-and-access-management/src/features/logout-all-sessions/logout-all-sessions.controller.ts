import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { LogoutAllSessionsHandler } from './logout-all-sessions.handler';
import { LogoutAllSessionsCommand } from './logout-all-sessions.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('auth')
export class LogoutAllSessionsController {
  constructor(
    private readonly handler: LogoutAllSessionsHandler,
    private readonly authCookies: AuthCookies,
  ) {}

  @Post('logout-all')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const command = new LogoutAllSessionsCommand(user_uuid);
    const revoked = await this.handler.handle(command);

    this.authCookies.clear(res);
    return { revoked };
  }
}
