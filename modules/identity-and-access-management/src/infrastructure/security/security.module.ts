import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { jwtModuleOptions } from './jwt-options';
import { Argon2PasswordHasher } from './argon2-password-hasher';
import { HmacOtpCodec } from './hmac-otp-codec';
import { HmacRefreshTokenCodec } from './hmac-refresh-token-codec';
import { JwtAccessTokenIssuer } from './jwt-access-token-issuer';
import { JwtVerificationTokenService } from './jwt-verification-token.service';
import { JwtAccessTokenAuthenticator } from './jwt-access-token-authenticator';
import { PASSWORD_HASHER } from '../../domain/security/interfaces/password-hasher.interface';
import { OTP_CODEC } from '../../domain/security/interfaces/otp-codec.interface';
import { REFRESH_TOKEN_CODEC } from '../../domain/security/interfaces/refresh-token-codec.interface';
import { ACCESS_TOKEN_ISSUER } from '../../domain/security/interfaces/access-token-issuer.interface';
import { VERIFICATION_TOKEN_SERVICE } from '../../domain/security/interfaces/verification-token.interface';
import {
  SESSION_LIFETIME,
  SessionLifetimeProvider,
} from './session-lifetime.provider';

/** Binds the security interfaces to their adapters; features import this module. */
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: jwtModuleOptions,
    }),
  ],
  providers: [
    JwtAccessTokenAuthenticator,
    SessionLifetimeProvider,
    { provide: PASSWORD_HASHER, useClass: Argon2PasswordHasher },
    { provide: OTP_CODEC, useClass: HmacOtpCodec },
    { provide: REFRESH_TOKEN_CODEC, useClass: HmacRefreshTokenCodec },
    { provide: ACCESS_TOKEN_ISSUER, useClass: JwtAccessTokenIssuer },
    {
      provide: VERIFICATION_TOKEN_SERVICE,
      useClass: JwtVerificationTokenService,
    },
  ],
  exports: [
    JwtAccessTokenAuthenticator,
    SESSION_LIFETIME,
    PASSWORD_HASHER,
    OTP_CODEC,
    REFRESH_TOKEN_CODEC,
    ACCESS_TOKEN_ISSUER,
    VERIFICATION_TOKEN_SERVICE,
  ],
})
export class SecurityModule {}
