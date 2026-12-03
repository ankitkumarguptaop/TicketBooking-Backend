import { randomUUID } from 'node:crypto';
import { constantTimeEquals } from '../common/constant-time-equals';
import {
  VerificationCodeExpired,
  VerificationCodeInvalid,
  VerificationCodeLocked,
  VerificationResendTooSoon,
} from './exceptions/exceptions';
import { VerificationChannel } from './enums/verification-channel.enum';
import { IssueVerificationCodeInterface } from './interfaces/verification-code';

/**
 * The numbers behind the rules, in one place.
 *  - 10 minutes: long enough to switch to the mail app, short enough that an
 *    old code in an inbox is useless
 *  - 5 attempts: a 6-digit code has 1,000,000 values, so 5 guesses succeed
 *    with probability 0.0005%. Without a cap, a script tries them all
 *  - 60 s cooldown: stops someone using us to spam an inbox or run up an SMS bill
 */
export const VERIFICATION_CODE_POLICY = {
  ttl_ms: 10 * 60 * 1000,
  resend_cooldown_ms: 60 * 1000,
  max_attempts: 5,
} as const;

/**
 * One code sent to one email address or phone number. Lives in Redis, not
 * Postgres: it is short-lived and the key expires with it.
 *
 * Only the NEWEST code per user and channel counts: the repository keeps
 * one key per (user, channel), so issuing a new code replaces the old one.
 *
 * Invariants:
 *  - a code is accepted at most once, and only before it expires
 *  - at most max_attempts guesses, then it is locked for good
 *  - a code proves only the destination it was sent to
 */
export class VerificationCode {
  uuid: string;
  user_uuid: string;
  channel: VerificationChannel;
  /** The email or phone the code was sent to, as it was at that moment. */
  destination: string;
  /** HMAC of the code. The code itself is never stored. */
  code_hash: string;
  created_at: Date;
  expires_at: Date;
  /** Guesses made so far, right or wrong. */
  attempts: number;
  /** Set once the right code was entered. A code works exactly once. */
  consumed_at: Date | null;
  /** Compare-and-swap version in Redis. 0 = never saved. */
  version: number;

  /**
   * A new code. `previous` is the newest existing code for this user and
   * channel (or null). Throws VerificationResendTooSoon if it was sent to
   * the same destination less than the cooldown ago. A NEW destination
   * (the user just changed their phone) may get a code at once.
   */
  static issue(
    params: IssueVerificationCodeInterface,
    previous: VerificationCode | null,
  ): VerificationCode {
    const { now } = params;

    if (previous && previous.destination === params.destination) {
      const wait_ms = previous.resendAvailableAt.getTime() - now.getTime();
      if (wait_ms > 0) {
        throw new VerificationResendTooSoon(Math.ceil(wait_ms / 1000));
      }
    }

    const code = new VerificationCode();
    code.uuid = randomUUID();
    code.user_uuid = params.user_uuid;
    code.channel = params.channel;
    code.destination = params.destination;
    code.code_hash = params.code_hash;
    code.created_at = now;
    code.expires_at = new Date(now.getTime() + VERIFICATION_CODE_POLICY.ttl_ms);
    code.attempts = 0;
    code.consumed_at = null;
    code.version = 0;
    return code;
  }

  /**
   * Checks a guess. On success the code is consumed. On a wrong guess it
   * counts the attempt and throws. The caller must save the code even when
   * this throws, otherwise the attempt counter never goes up.
   *
   * @param current_destination the user's email/phone NOW. If it changed
   *   since the code was sent, the code proves the old one, so it's refused.
   */
  verify(presented_hash: string, current_destination: string, now: Date): void {
    if (
      this.consumed_at !== null ||
      now >= this.expires_at ||
      current_destination !== this.destination
    ) {
      throw new VerificationCodeExpired();
    }
    if (this.attempts >= VERIFICATION_CODE_POLICY.max_attempts) {
      throw new VerificationCodeLocked();
    }

    // Count the guess BEFORE comparing, so every guess costs one attempt.
    this.attempts += 1;

    if (!constantTimeEquals(presented_hash, this.code_hash)) {
      const attempts_left =
        VERIFICATION_CODE_POLICY.max_attempts - this.attempts;
      if (attempts_left === 0) throw new VerificationCodeLocked();
      throw new VerificationCodeInvalid(attempts_left);
    }

    this.consumed_at = now;
  }

  /** When the user may ask for another code for the same destination. */
  get resendAvailableAt(): Date {
    return new Date(
      this.created_at.getTime() + VERIFICATION_CODE_POLICY.resend_cooldown_ms,
    );
  }
}
