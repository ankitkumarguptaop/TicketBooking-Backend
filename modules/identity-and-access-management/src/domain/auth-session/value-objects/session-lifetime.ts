import { InvalidSessionLifetime } from '../exceptions/exceptions';

/**
 * How long a session may live.
 *  - idle: the refresh token expires if unused for this long (sliding)
 *  - absolute: the session dies this long after login, however active it
 *    is; rotation never extends past it, so a stolen-and-kept-alive session
 *    still ends
 */
export class SessionLifetime {
  private constructor(
    readonly idle_ttl_ms: number,
    readonly absolute_ttl_ms: number,
  ) {}

  static of(params: {
    idle_ttl_seconds: number;
    absolute_ttl_seconds: number;
  }): SessionLifetime {
    const { idle_ttl_seconds, absolute_ttl_seconds } = params;
    if (
      !Number.isInteger(idle_ttl_seconds) ||
      !Number.isInteger(absolute_ttl_seconds) ||
      idle_ttl_seconds <= 0 ||
      absolute_ttl_seconds < idle_ttl_seconds
    ) {
      throw new InvalidSessionLifetime(idle_ttl_seconds, absolute_ttl_seconds);
    }
    return new SessionLifetime(
      idle_ttl_seconds * 1000,
      absolute_ttl_seconds * 1000,
    );
  }
}
