import { Body, Controller, Inject, Post, Res } from '@nestjs/common';
import type { Response } from 'express';
import { RegisterUserAccountHandler } from './register-user-account.handler';
import { RegisterUserAccountValidator } from './register-user-account.validator';
import { RegisterUserAccountCommand } from './register-user-account.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';
import {
  VERIFICATION_TOKEN_SERVICE,
  type VerificationTokenService,
} from '../../domain/security/interfaces/verification-token.interface';

@Controller('auth')
export class RegisterUserAccountController {
  constructor(
    private readonly handler: RegisterUserAccountHandler,
    private readonly authCookies: AuthCookies,
    @Inject(VERIFICATION_TOKEN_SERVICE)
    private readonly verificationTokenService: VerificationTokenService,
  ) {}

  /** Not signed in yet: the verification cookie lets the user verify their email next. */
  @Post('register')
  public async handle(
    @Body() body: RegisterUserAccountValidator,
    @Res({ passthrough: true }) res: Response,
  ) {
    const command = new RegisterUserAccountCommand(body);
    const userAccount = await this.handler.handle(command);

    this.authCookies.setVerification(
      res,
      await this.verificationTokenService.issue(userAccount.uuid),
    );

    return {
      message: 'Account created. Verify your email to sign in',
      user_uuid: userAccount.uuid,
    };
  }
}
