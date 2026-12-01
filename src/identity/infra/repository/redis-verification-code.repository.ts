import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from '../../../shared/infra/redis/redis.module';
import { ConcurrentVerificationUpdateError } from '../../domain/errors/identity.errors';
import { VerificationCodeRepository } from '../../domain/ports/verification-code.repository';
import { VerificationChannel } from '../../domain/verification/verification-channel.enum';
import { VerificationCode } from '../../domain/verification/verification-code.aggregate';
import {
  VerificationCodeMapper,
  VerificationCodeRecord,
} from '../mappers/verification-code.mapper';

/**
 * Extra lifetime past `expiresAt`. Without it a guess made in the last
 * milliseconds could find the key gone at save time and get a confusing
 * "concurrent update" instead of the domain's "code expired".
 */
const TTL_GRACE_MS = 5_000;

/**
 * Compare-and-swap for one code, atomic because Redis runs a script as one step.
 *   KEYS[1] code key
 *   ARGV[1] id the caller loaded   ARGV[2] version the caller loaded
 *   ARGV[3] new JSON               ARGV[4] '1' = consumed, delete the key
 * Returns 1 if written, 0 if the key changed (or vanished) since it was loaded.
 */
const COMPARE_AND_SWAP = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local current = cjson.decode(raw)
if current.id ~= ARGV[1] or current.version ~= tonumber(ARGV[2]) then
  return 0
end
if ARGV[4] == '1' then
  redis.call('DEL', KEYS[1])
else
  redis.call('SET', KEYS[1], ARGV[3], 'KEEPTTL')
end
return 1
`;

/**
 * Verification / password-reset codes live in Redis, one key per user and
 * channel: `identity:otp:<userId>:<channel>`.
 *
 *  - The key holds only the NEWEST code, which is the only one that counts,
 *    so issuing a code simply overwrites the previous one.
 *  - Redis expires the key with the code (PX), so no cleanup job is needed.
 *  - A consumed code is deleted at once: it can never be used again.
 *  - A locked code (5 wrong guesses) stays until its TTL, so it stays locked.
 *
 * Still only an HMAC of the code is stored (see HmacOtpCodec).
 */
@Injectable()
export class RedisVerificationCodeRepository implements VerificationCodeRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async findLatest(
    userId: string,
    channel: VerificationChannel,
  ): Promise<VerificationCode | null> {
    const raw = await this.redis.get(keyFor(userId, channel));
    if (!raw) return null;
    return VerificationCodeMapper.toDomain(
      JSON.parse(raw) as VerificationCodeRecord,
    );
  }

  async save(code: VerificationCode): Promise<void> {
    const key = keyFor(code.userId, code.channel);

    if (code.version === 0) {
      const ttlMs = code.expiresAt.getTime() - Date.now() + TTL_GRACE_MS;
      const record = VerificationCodeMapper.toRecord(code, 1);
      await this.redis.set(key, JSON.stringify(record), 'PX', ttlMs);
      return;
    }

    // Without the CAS, 10 parallel guesses could all read attempts=0 and each
    // write attempts=1, bypassing the 5-guess limit.
    const record = VerificationCodeMapper.toRecord(code, code.version + 1);
    const written = await this.redis.eval(
      COMPARE_AND_SWAP,
      1,
      key,
      code.id,
      String(code.version),
      JSON.stringify(record),
      code.consumedAt ? '1' : '0',
    );
    if (written !== 1) {
      throw new ConcurrentVerificationUpdateError();
    }
  }
}

function keyFor(userId: string, channel: VerificationChannel): string {
  return `identity:otp:${userId}:${channel}`;
}
