import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ResetPasswordHandler } from './reset-password.handler';
import { ResetPasswordCommand } from './reset-password.command';
import { ChangePasswordValidator } from './reset-password.validator';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import type { AuthenticatedUser } from 'modules/shared/domain/authentication/authenticated-user.interface';

@Controller('users/me/password')
export class ChangePasswordController {
  constructor(private readonly handler: ResetPasswordHandler) {}

  @Post()
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: ChangePasswordValidator,
  ): Promise<void> {
    const command = new ResetPasswordCommand(
      user.email,
      body.code,
      body.new_password,
      user.session_uuid,
    );
    await this.handler.handle(command);
  }
}
