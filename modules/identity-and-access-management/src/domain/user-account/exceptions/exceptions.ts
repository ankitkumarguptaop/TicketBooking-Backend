export class InvalidEmail extends Error {
  constructor(raw: string) {
    super(`"${raw}" is not a valid email address`);
    this.name = 'InvalidEmail';
  }
}

export class InvalidFullName extends Error {
  constructor(max_length: number) {
    super(`Full name must be between 1 and ${max_length} characters`);
    this.name = 'InvalidFullName';
  }
}

export class InvalidPhone extends Error {
  constructor(raw: string) {
    super(
      `"${raw}" is not a valid phone number (optional +, then 10-15 digits)`,
    );
    this.name = 'InvalidPhone';
  }
}

export class EmailAlreadyRegistered extends Error {
  constructor() {
    super('An account with this email already exists');
    this.name = 'EmailAlreadyRegistered';
  }
}

/** Deliberately vague: never reveal whether the email or the password was wrong. */
export class InvalidCredentials extends Error {
  constructor() {
    super('Invalid email or password');
    this.name = 'InvalidCredentials';
  }
}

export class UserAccountNotFound extends Error {
  constructor() {
    super('User account not found');
    this.name = 'UserAccountNotFound';
  }
}

/**
 * Right password, but the email was never verified. Only thrown AFTER the
 * password check, so it reveals nothing to someone guessing emails.
 * Carries the user uuid so the controller can start verification; the
 * exception mapper never sends it to the client.
 */
export class EmailNotVerified extends Error {
  constructor(readonly user_uuid: string) {
    super("Your email isn't verified. Complete your registration to sign in");
    this.name = 'EmailNotVerified';
  }
}

/** The email or phone is already verified; no code needed. */
export class AlreadyVerified extends Error {
  constructor(channel: string) {
    super(`Your ${channel.replace('_', ' ')} is already verified`);
    this.name = 'AlreadyVerified';
  }
}

/** The super admin's role is fixed: it comes from the seed, never from the API. */
export class SuperAdminRoleImmutable extends Error {
  constructor() {
    super("The super admin's role can't be changed");
    this.name = 'SuperAdminRoleImmutable';
  }
}

export class UserAccountIsNotAdmin extends Error {
  constructor() {
    super('This user is not an admin');
    this.name = 'UserAccountIsNotAdmin';
  }
}

export class SuperAdminAlreadyExists extends Error {
  constructor() {
    super('A super admin already exists');
    this.name = 'SuperAdminAlreadyExists';
  }
}
