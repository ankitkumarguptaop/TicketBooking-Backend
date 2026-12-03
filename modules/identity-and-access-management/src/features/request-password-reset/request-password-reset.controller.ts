import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RequestPasswordResetHandler } from './request-password-reset.handler';
import { RequestPasswordResetCommand } from './request-password-reset.command';
import { RequestPasswordResetValidator } from './request-password-reset.validator';

@Controller('auth/password-reset')
export class RequestPasswordResetController {
  constructor(private readonly handler: RequestPasswordResetHandler) {}

  @Post('request')
  @HttpCode(HttpStatus.OK)
  public async handle(@Body() body: RequestPasswordResetValidator) {
    const command = new RequestPasswordResetCommand(body.email);
    return this.handler.handle(command);
  }
}
