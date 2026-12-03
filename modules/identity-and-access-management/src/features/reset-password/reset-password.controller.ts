import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ResetPasswordHandler } from './reset-password.handler';
import { ResetPasswordCommand } from './reset-password.command';
import { ResetPasswordValidator } from './reset-password.validator';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';

@Controller('auth/password-reset')
export class ResetPasswordController {
  constructor(
    private readonly handler: ResetPasswordHandler,
    private readonly authCookies: AuthCookies,
  ) {}

  @Post('confirm')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Header('Cache-Control', 'no-store')
  public async handle(
    @Body() body: ResetPasswordValidator,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const command = new ResetPasswordCommand(
      body.email,
      body.code,
      body.new_password,
    );
    await this.handler.handle(command);

    this.authCookies.clear(res);
  }
}
