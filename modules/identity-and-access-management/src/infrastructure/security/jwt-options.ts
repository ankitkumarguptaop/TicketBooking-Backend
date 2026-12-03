import { ConfigService } from '@nestjs/config';
import { JwtModuleOptions } from '@nestjs/jwt';

const JWT_ALGORITHM = 'HS256';

/** One place for access-token signing and verification settings. */
export function jwtModuleOptions(
  configService: ConfigService,
): JwtModuleOptions {
  const secret = configService.getOrThrow<string>('JWT_ACCESS_SECRET');
  if (secret.length < 32) {
    throw new Error('JWT_ACCESS_SECRET must be at least 32 characters');
  }
  const issuer = configService.get<string>('JWT_ISSUER', 'ticket-booking-api');
  const audience = configService.get<string>('JWT_AUDIENCE', 'ticket-booking');

  return {
    secret,
    signOptions: {
      algorithm: JWT_ALGORITHM,
      expiresIn: Number(configService.get('JWT_ACCESS_TTL_SECONDS', 900)),
      issuer,
      audience,
    },
    verifyOptions: {
      algorithms: [JWT_ALGORITHM], // never trust the token's own "alg"
      issuer,
      audience,
    },
  };
}
