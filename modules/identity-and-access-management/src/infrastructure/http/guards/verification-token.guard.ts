import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';
import {
  VERIFICATION_TOKEN_SERVICE,
  type VerificationTokenService,
} from '../../../domain/security/interfaces/verification-token.interface';
import { VerificationSessionExpired } from '../../../domain/verification-code/exceptions/exceptions';
import { AuthCookies } from '../cookies/auth-cookies';

export type RequestWithVerifyingUser = Request & {
  verifying_user_uuid?: string;
};

/** Lets a not-yet-verified user (no session) reach the verification routes. */
@Injectable()
export class VerificationTokenGuard implements CanActivate {
  constructor(
    @Inject(VERIFICATION_TOKEN_SERVICE)
    private readonly verificationTokenService: VerificationTokenService,
    private readonly authCookies: AuthCookies,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<RequestWithVerifyingUser>();

    const user_uuid = await this.verificationTokenService.verify(
      this.authCookies.readVerificationToken(request),
    );
    if (!user_uuid) throw new VerificationSessionExpired();

    request.verifying_user_uuid = user_uuid;
    return true;
  }
}
