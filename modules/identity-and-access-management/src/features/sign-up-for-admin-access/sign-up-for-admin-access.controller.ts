import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { SignUpForAdminAccessHandler } from './sign-up-for-admin-access.handler';
import { SignUpForAdminAccessCommand } from './sign-up-for-admin-access.command';
import { SignUpForAdminAccessValidator } from './sign-up-for-admin-access.validator';

@Controller('admin-access-requests')
export class SignUpForAdminAccessController {
  constructor(private readonly handler: SignUpForAdminAccessHandler) {}

  /** Public: no session yet. Accepted, not signed in: a super admin decides first. */
  @Post('sign-up')
  @HttpCode(HttpStatus.ACCEPTED)
  public async handle(@Body() body: SignUpForAdminAccessValidator) {
    await this.handler.handle(new SignUpForAdminAccessCommand(body));

    return {
      message:
        'Request received. A super admin reviews it before your first sign-in',
    };
  }
}
