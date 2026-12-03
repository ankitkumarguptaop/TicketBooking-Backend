import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from 'modules/shared/infrastructure/redis/redis.module';
import { VerificationCode } from 'modules/identity-and-access-management/src/domain/verification-code/verification-code';
import { VerificationChannel } from 'modules/identity-and-access-management/src/domain/verification-code/enums/verification-channel.enum';
import { ConcurrentVerificationUpdate } from 'modules/identity-and-access-management/src/domain/verification-code/exceptions/exceptions';

/** Keep the key a few seconds past expires_at so "expired" beats "no code". */
const TTL_GRACE_MS = 5_000;

/**
 * Atomic compare-and-swap on the version: two requests that loaded the same
 * code can't both count an attempt or both consume it. A consumed code is
 * deleted, so it can never be used again.
 */
const COMPARE_AND_SWAP = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 0 end
local current = cjson.decode(raw)
if current.uuid ~= ARGV[1] or current.version ~= tonumber(ARGV[2]) then
  return 0
end
if ARGV[4] == '1' then
  redis.call('DEL', KEYS[1])
else
  redis.call('SET', KEYS[1], ARGV[3], 'KEEPTTL')
end
return 1
`;

interface VerificationCodeRecord {
  uuid: string;
  user_uuid: string;
  channel: VerificationChannel;
  destination: string;
  code_hash: string;
  created_at: string;
  expires_at: string;
  attempts: number;
  consumed_at: string | null;
  version: number;
}

/**
 * Verification codes live in Redis: one key per (user, channel) holding the
 * newest code, expiring with it. Issuing a new code overwrites the key, so
 * older codes stop working without being touched.
 */
@Injectable()
export class VerificationCodeRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async findLatest(
    user_uuid: string,
    channel: VerificationChannel,
  ): Promise<VerificationCode | null> {
    const raw = await this.redis.get(keyFor(user_uuid, channel));
    if (!raw) return null;
    return toDomain(JSON.parse(raw) as VerificationCodeRecord);
  }

  async save(code: VerificationCode): Promise<void> {
    const key = keyFor(code.user_uuid, code.channel);

    if (code.version === 0) {
      const ttl_ms = code.expires_at.getTime() - Date.now() + TTL_GRACE_MS;
      await this.redis.set(
        key,
        JSON.stringify(toRecord(code, 1)),
        'PX',
        Math.max(ttl_ms, 1),
      );
      code.version = 1;
      return;
    }

    const written = await this.redis.eval(
      COMPARE_AND_SWAP,
      1,
      key,
      code.uuid,
      String(code.version),
      JSON.stringify(toRecord(code, code.version + 1)),
      code.consumed_at ? '1' : '0',
    );
    if (written !== 1) throw new ConcurrentVerificationUpdate();
    code.version += 1;
  }
}

function keyFor(user_uuid: string, channel: VerificationChannel): string {
  return `identity:otp:${user_uuid}:${channel}`;
}

function toRecord(
  code: VerificationCode,
  version: number,
): VerificationCodeRecord {
  return {
    uuid: code.uuid,
    user_uuid: code.user_uuid,
    channel: code.channel,
    destination: code.destination,
    code_hash: code.code_hash,
    created_at: code.created_at.toISOString(),
    expires_at: code.expires_at.toISOString(),
    attempts: code.attempts,
    consumed_at: code.consumed_at?.toISOString() ?? null,
    version,
  };
}

function toDomain(record: VerificationCodeRecord): VerificationCode {
  const code = new VerificationCode();
  code.uuid = record.uuid;
  code.user_uuid = record.user_uuid;
  code.channel = record.channel;
  code.destination = record.destination;
  code.code_hash = record.code_hash;
  code.created_at = new Date(record.created_at);
  code.expires_at = new Date(record.expires_at);
  code.attempts = record.attempts;
  code.consumed_at = record.consumed_at ? new Date(record.consumed_at) : null;
  code.version = record.version;
  return code;
}
