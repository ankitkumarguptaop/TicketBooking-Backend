import { Module } from '@nestjs/common';
import { SecurityModule } from '../security/security.module';
import { AuthCookies } from './cookies/auth-cookies';
import { VerificationTokenGuard } from './guards/verification-token.guard';

/** Cookies and the verification guard, for the features that need them. */
@Module({
  imports: [SecurityModule],
  providers: [AuthCookies, VerificationTokenGuard],
  exports: [AuthCookies, VerificationTokenGuard, SecurityModule],
})
export class IdentityHttpModule {}
