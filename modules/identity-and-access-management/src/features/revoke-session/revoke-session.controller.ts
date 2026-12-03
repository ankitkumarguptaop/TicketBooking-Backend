import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { RevokeSessionHandler } from './revoke-session.handler';
import { RevokeSessionCommand } from './revoke-session.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import type { AuthenticatedUser } from 'modules/shared/domain/authentication/authenticated-user.interface';

@Controller('auth')
export class RevokeSessionController {
  constructor(
    private readonly handler: RevokeSessionHandler,
    private readonly authCookies: AuthCookies,
  ) {}

  @Delete('sessions/:session_uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser() user: AuthenticatedUser,
    @Param('session_uuid', ParseUUIDPipe) session_uuid: string,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const command = new RevokeSessionCommand(user.user_uuid, session_uuid);
    await this.handler.handle(command);

    if (session_uuid === user.session_uuid) this.authCookies.clear(res);
  }
}
