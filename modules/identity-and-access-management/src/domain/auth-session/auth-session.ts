import { Event } from 'modules/shared/domain/common/event';
import { Command } from 'modules/shared/domain/common/command';
import { constantTimeEquals } from '../common/constant-time-equals';
import {
  RefreshTokenReuseDetected,
  SessionExpired,
  SessionRevoked,
} from './exceptions/exceptions';
import { SessionRevocationReason } from './enums/session-revocation-reason.enum';
import { SessionLifetime } from './value-objects/session-lifetime';
import {
  RotateAuthSessionInterface,
  StartAuthSessionInterface,
} from './interfaces/auth-session';
import { SessionStartedEvent } from './events/session-started.event';
import { SessionRevokedEvent } from './events/session-revoked.event';
import { RefreshTokenReuseDetectedEvent } from './events/refresh-token-reuse-detected.event';

const MESSAGES = Symbol('messages');

/**
 * One login on one device.
 *
 * The session is the refresh-token "family": every rotation replaces
 * token_hash, so exactly one refresh token is valid at a time. Presenting
 * any other token for this session means a copy was taken -> the session
 * revokes itself. Other devices' sessions are untouched.
 *
 * Invariants:
 *  - a revoked session never becomes active again
 *  - last_used_at / idle_expires_at never pass absolute_expires_at
 *  - only the current token hash can rotate the session
 */
export class AuthSession {
  [MESSAGES]: Array<Command | Event> = [];

  private get messages(): Array<Command | Event> {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  /** The account this session belongs to. Referenced by uuid only. */
  user_uuid: string;
  /** Hash of the ONE refresh token currently valid for this session. */
  token_hash: string;
  device_name: string | null;
  user_agent: string | null;
  ip_address: string | null;
  last_used_at: Date;
  idle_expires_at: Date;
  absolute_expires_at: Date;
  revoked_at: Date | null;
  revoked_reason: SessionRevocationReason | null;
  /** Optimistic lock: MikroORM refuses a flush if someone else saved first. */
  version: number;
  created_at: Date;
  updated_at: Date;

  static start(params: StartAuthSessionInterface): AuthSession {
    const { uuid, user_uuid, token_hash, device, lifetime, now } = params;
    const session = new AuthSession();

    session.uuid = uuid;
    session.user_uuid = user_uuid;
    session.token_hash = token_hash;
    session.device_name = device.device_name;
    session.user_agent = device.user_agent;
    session.ip_address = device.ip_address;
    session.created_at = now;
    session.updated_at = now;
    session.last_used_at = now;
    session.absolute_expires_at = new Date(
      now.getTime() + lifetime.absolute_ttl_ms,
    );
    session.idle_expires_at = AuthSession.idleExpiry(
      now,
      lifetime,
      session.absolute_expires_at,
    );
    session.revoked_at = null;
    session.revoked_reason = null;

    session.messages.push(
      new SessionStartedEvent({
        session_uuid: uuid,
        user_uuid,
        device_name: device.device_name,
        ip_address: device.ip_address,
        started_at: now,
      }),
    );
    return session;
  }

  /**
   * Exchanges the current refresh token for the next one.
   * Throws RefreshTokenReuseDetected AFTER revoking itself when the
   * presented token is not the current one; the caller must still save the
   * session so the revocation sticks.
   */
  rotate(params: RotateAuthSessionInterface): void {
    const { presented_token_hash, next_token_hash, lifetime, now } = params;

    this.assertActive(now);

    if (!this.matches(presented_token_hash)) {
      this.markCompromised(now);
      throw new RefreshTokenReuseDetected();
    }

    this.token_hash = next_token_hash;
    this.last_used_at = now;
    this.idle_expires_at = AuthSession.idleExpiry(
      now,
      lifetime,
      this.absolute_expires_at,
    );
  }

  /**
   * Logout from this device. A stale token still ends the session, but is
   * recorded as reuse, because whoever sent it should not have had it.
   */
  logout(presented_token_hash: string, now: Date): void {
    if (this.revoked_at) return;
    if (this.matches(presented_token_hash)) {
      this.revoke(SessionRevocationReason.LOGOUT, now);
    } else {
      this.markCompromised(now);
    }
  }

  /** Idempotent: revoking a revoked session changes nothing. */
  revoke(reason: SessionRevocationReason, now: Date): void {
    if (this.revoked_at) return;

    this.revoked_at = now;
    this.revoked_reason = reason;
    this.messages.push(
      new SessionRevokedEvent({
        session_uuid: this.uuid,
        user_uuid: this.user_uuid,
        reason,
        revoked_at: now,
      }),
    );
  }

  /**
   * A copy of a refresh token for this session is in someone else's hands
   * (replayed old token, or two parties racing the same token). Kill it.
   */
  markCompromised(now: Date): void {
    if (this.revoked_at) return;

    this.messages.push(
      new RefreshTokenReuseDetectedEvent({
        session_uuid: this.uuid,
        user_uuid: this.user_uuid,
        detected_at: now,
      }),
    );
    this.revoke(SessionRevocationReason.REUSE_DETECTED, now);
  }

  isActive(now: Date): boolean {
    return (
      this.revoked_at === null &&
      now < this.idle_expires_at &&
      now < this.absolute_expires_at
    );
  }

  belongsTo(user_uuid: string): boolean {
    return this.user_uuid === user_uuid;
  }

  /** When the current refresh token stops working (the cookie's Max-Age). */
  refreshTokenExpiresAt(): Date {
    return this.idle_expires_at;
  }

  getMessages(): Array<Command | Event> {
    return this[MESSAGES] || [];
  }

  private assertActive(now: Date): void {
    if (this.revoked_at) throw new SessionRevoked();
    if (!this.isActive(now)) throw new SessionExpired();
  }

  private matches(presented_token_hash: string): boolean {
    return constantTimeEquals(presented_token_hash, this.token_hash);
  }

  private static idleExpiry(
    now: Date,
    lifetime: SessionLifetime,
    absolute_expires_at: Date,
  ): Date {
    const idle = now.getTime() + lifetime.idle_ttl_ms;
    return new Date(Math.min(idle, absolute_expires_at.getTime()));
  }
}
