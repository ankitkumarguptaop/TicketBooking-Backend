/** A new code was asked for before the resend cooldown ended. */
export class VerificationResendTooSoon extends Error {
  constructor(readonly retry_after_seconds: number) {
    super(
      `Please wait ${retry_after_seconds} seconds before requesting a new code`,
    );
    this.name = 'VerificationResendTooSoon';
  }
}

/** Confirm was called but no code was ever sent for this channel. */
export class NoVerificationCode extends Error {
  constructor() {
    super('No code has been sent yet. Request a new code');
    this.name = 'NoVerificationCode';
  }
}

export class VerificationCodeInvalid extends Error {
  constructor(readonly attempts_left: number) {
    super(
      `That code isn't right. ${attempts_left} attempt${attempts_left === 1 ? '' : 's'} left`,
    );
    this.name = 'VerificationCodeInvalid';
  }
}

/**
 * Expired, already used, or sent to an address/number the user has since
 * changed. Same message for all: in every case the answer is "get a new code".
 */
export class VerificationCodeExpired extends Error {
  constructor() {
    super('This code has expired. Request a new code');
    this.name = 'VerificationCodeExpired';
  }
}

/** Too many wrong guesses: this code is dead, even if the next guess is right. */
export class VerificationCodeLocked extends Error {
  constructor() {
    super('Too many wrong attempts. Request a new code');
    this.name = 'VerificationCodeLocked';
  }
}

/** Two requests used the same code at once (compare-and-swap lost). */
export class ConcurrentVerificationUpdate extends Error {
  constructor() {
    super('This code was used by another request at the same time. Try again');
    this.name = 'ConcurrentVerificationUpdate';
  }
}

/** The verification cookie is missing, forged or expired. */
export class VerificationSessionExpired extends Error {
  constructor() {
    super('Your verification link expired. Sign in to continue');
    this.name = 'VerificationSessionExpired';
  }
}
