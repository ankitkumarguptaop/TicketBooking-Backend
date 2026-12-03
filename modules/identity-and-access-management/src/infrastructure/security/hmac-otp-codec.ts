import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomInt } from 'node:crypto';
import {
  GeneratedOtp,
  OtpCodec,
} from '../../domain/security/interfaces/otp-codec.interface';

const CODE_LENGTH = 6;

/** 6-digit codes from a CSPRNG; only HMAC(pepper, scope:code) is stored. */
@Injectable()
export class HmacOtpCodec implements OtpCodec {
  private readonly pepper: Buffer;

  constructor(configService: ConfigService) {
    const pepper = configService.getOrThrow<string>('VERIFICATION_CODE_PEPPER');
    if (pepper.length < 32) {
      throw new Error(
        'VERIFICATION_CODE_PEPPER must be at least 32 characters',
      );
    }
    this.pepper = Buffer.from(pepper, 'utf8');
  }

  generate(scope: string): GeneratedOtp {
    const code = randomInt(0, 10 ** CODE_LENGTH)
      .toString()
      .padStart(CODE_LENGTH, '0');
    return { code, hash: this.hash(scope, code) };
  }

  hash(scope: string, code: string): string {
    return createHmac('sha256', this.pepper)
      .update(`${scope}:${code}`)
      .digest('hex');
  }
}
