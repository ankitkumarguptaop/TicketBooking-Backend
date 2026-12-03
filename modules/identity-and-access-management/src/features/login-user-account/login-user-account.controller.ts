import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  LoginUserAccountHandler,
  LoginResult,
} from './login-user-account.handler';
import { LoginUserAccountValidator } from './login-user-account.validator';
import { LoginUserAccountCommand } from './login-user-account.command';
import { AuthCookies } from '../../infrastructure/http/cookies/auth-cookies';
import { EmailNotVerified } from '../../domain/user-account/exceptions/exceptions';
import { SessionDevice } from '../../domain/auth-session/interfaces/auth-session';
import {
  VERIFICATION_TOKEN_SERVICE,
  type VerificationTokenService,
} from '../../domain/security/interfaces/verification-token.interface';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { UserAccountTransformer } from '../../infrastructure/http/transformers/user-account.transformer';

@Controller('auth')
export class LoginUserAccountController {
  constructor(
    private readonly handler: LoginUserAccountHandler,
    private readonly resourceManager: ResourceManager,
    private readonly authCookies: AuthCookies,
    @Inject(VERIFICATION_TOKEN_SERVICE)
    private readonly verificationTokenService: VerificationTokenService,
  ) {}

  /**
   * Tokens go in httpOnly cookies, never in the body. An unverified email
   * gets a 403 plus the verification cookie, so the client can go straight
   * to the "enter your code" screen.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  public async handle(
    @Body() body: LoginUserAccountValidator,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    let result: LoginResult;
    try {
      const command = new LoginUserAccountCommand(
        body,
        this.deviceOf(req, body.device_name),
      );
      result = await this.handler.handle(command);
    } catch (error) {
      if (error instanceof EmailNotVerified) {
        this.authCookies.setVerification(
          res,
          await this.verificationTokenService.issue(error.user_uuid),
        );
      }
      throw error;
    }

    this.authCookies.set(res, result.tokens);
    this.authCookies.clearVerification(res);

    return {
      user: await this.resourceManager.item(
        result.user_account,
        new UserAccountTransformer(),
      ),
      access_token_expires_at: result.tokens.access_token_expires_at,
    };
  }

  private deviceOf(req: Request, device_name?: string): SessionDevice {
    const user_agent = req.get('user-agent');
    return {
      device_name: device_name?.trim() || null,
      user_agent: user_agent ? user_agent.slice(0, 512) : null,
      ip_address: req.ip ? req.ip.slice(0, 45) : null,
    };
  }
}
