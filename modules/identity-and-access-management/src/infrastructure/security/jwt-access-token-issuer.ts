import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import {
  AccessTokenClaims,
  AccessTokenIssuer,
  IssuedAccessToken,
} from '../../domain/security/interfaces/access-token-issuer.interface';

@Injectable()
export class JwtAccessTokenIssuer implements AccessTokenIssuer {
  constructor(private readonly jwtService: JwtService) {}

  async issue(claims: AccessTokenClaims): Promise<IssuedAccessToken> {
    const token = await this.jwtService.signAsync(
      { ...claims },
      { jwtid: randomUUID() },
    );
    const { exp } = this.jwtService.decode<{ exp: number }>(token);
    return { token, expires_at: new Date(exp * 1000) };
  }
}
