import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { RequestPasswordResetHandler } from './request-password-reset.handler';
import { RequestPasswordResetCommand } from './request-password-reset.command';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

/** Signed-in "change password": same code, sent to the account's own email. */
@Controller('users/me/password')
export class RequestPasswordChangeCodeController {
  constructor(private readonly handler: RequestPasswordResetHandler) {}

  @Post('code')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(@CurrentUser('email') email: string) {
    const command = new RequestPasswordResetCommand(email);
    return this.handler.handle(command);
  }
}
