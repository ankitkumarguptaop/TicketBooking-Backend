import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes } from 'node:crypto';
import {
  GeneratedRefreshToken,
  ParsedRefreshToken,
  RefreshTokenCodec,
} from '../../domain/security/interfaces/refresh-token-codec.interface';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SECRET_RE = /^[A-Za-z0-9_-]{43}$/;
const MAX_TOKEN_LENGTH = 100;

@Injectable()
export class HmacRefreshTokenCodec implements RefreshTokenCodec {
  private readonly pepper: Buffer;

  constructor(configService: ConfigService) {
    const pepper = configService.getOrThrow<string>('REFRESH_TOKEN_PEPPER');
    if (pepper.length < 32) {
      throw new Error('REFRESH_TOKEN_PEPPER must be at least 32 characters');
    }
    this.pepper = Buffer.from(pepper, 'utf8');
  }

  generate(session_uuid: string): GeneratedRefreshToken {
    const secret = randomBytes(32).toString('base64url');
    return {
      token: `${session_uuid}.${secret}`,
      hash: this.hash(session_uuid, secret),
    };
  }

  parse(raw: unknown): ParsedRefreshToken | null {
    if (typeof raw !== 'string' || raw.length > MAX_TOKEN_LENGTH) return null;

    const parts = raw.split('.');
    if (parts.length !== 2) return null;
    const [session_uuid, secret] = parts;
    if (!UUID_RE.test(session_uuid) || !SECRET_RE.test(secret)) return null;

    return {
      session_uuid: session_uuid.toLowerCase(),
      hash: this.hash(session_uuid, secret),
    };
  }

  private hash(session_uuid: string, secret: string): string {
    return createHmac('sha256', this.pepper)
      .update(`${session_uuid.toLowerCase()}.${secret}`)
      .digest('hex');
  }
}
