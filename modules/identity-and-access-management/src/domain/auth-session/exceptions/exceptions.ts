/** Malformed, unknown or forged refresh token. */
export class InvalidRefreshToken extends Error {
  constructor() {
    super('Session is no longer valid, please sign in again');
    this.name = 'InvalidRefreshToken';
  }
}

export class SessionExpired extends Error {
  constructor() {
    super('Session is no longer valid, please sign in again');
    this.name = 'SessionExpired';
  }
}

export class SessionRevoked extends Error {
  constructor() {
    super('Session is no longer valid, please sign in again');
    this.name = 'SessionRevoked';
  }
}

/** A rotated refresh token was replayed; the session has been revoked. */
export class RefreshTokenReuseDetected extends Error {
  constructor() {
    super('Session is no longer valid, please sign in again');
    this.name = 'RefreshTokenReuseDetected';
  }
}

/** Unknown session, or one owned by someone else (same answer on purpose). */
export class SessionNotFound extends Error {
  constructor() {
    super('Session not found');
    this.name = 'SessionNotFound';
  }
}

export class InvalidSessionLifetime extends Error {
  constructor(idle_ttl_seconds: number, absolute_ttl_seconds: number) {
    super(
      `Invalid session lifetime: idle=${idle_ttl_seconds}s absolute=${absolute_ttl_seconds}s ` +
        '(both must be positive integers and idle <= absolute)',
    );
    this.name = 'InvalidSessionLifetime';
  }
}
