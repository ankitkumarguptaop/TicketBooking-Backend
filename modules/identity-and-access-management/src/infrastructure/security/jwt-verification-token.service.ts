import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  IssuedVerificationToken,
  VerificationTokenService,
} from '../../domain/security/interfaces/verification-token.interface';

const TTL_SECONDS = 30 * 60;
const PURPOSE = 'verify-contact';

interface VerificationClaims {
  sub: string;
  purpose: string;
}

/** Same key as access tokens, but its own audience, so neither can stand in for the other. */
@Injectable()
export class JwtVerificationTokenService implements VerificationTokenService {
  private readonly audience: string;

  constructor(
    private readonly jwtService: JwtService,
    configService: ConfigService,
  ) {
    this.audience = `${configService.get<string>('JWT_AUDIENCE', 'ticket-booking')}:verification`;
  }

  async issue(user_uuid: string): Promise<IssuedVerificationToken> {
    const claims: VerificationClaims = { sub: user_uuid, purpose: PURPOSE };
    const token = await this.jwtService.signAsync(claims, {
      audience: this.audience,
      expiresIn: TTL_SECONDS,
    });
    return { token, expires_at: new Date(Date.now() + TTL_SECONDS * 1000) };
  }

  async verify(token: unknown): Promise<string | null> {
    if (typeof token !== 'string' || !token) return null;
    try {
      const claims = await this.jwtService.verifyAsync<VerificationClaims>(
        token,
        { audience: this.audience },
      );
      return claims.purpose === PURPOSE && claims.sub ? claims.sub : null;
    } catch {
      return null;
    }
  }
}
