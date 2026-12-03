import { InvalidEmail } from '../exceptions/exceptions';

/** Matches the varchar(320) column: 64 (local) + 1 (@) + 255 (domain). */
const MAX_LENGTH = 320;

/**
 * Pragmatic shape check, not full RFC 5322: local part @ domain . tld,
 * no whitespace, no second "@". Real proof is the verification email.
 */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Email value object: immutable, always valid once created.
 * Normalising here (trim + lowercase) means register, login and password
 * reset all agree that "A@x.com" and "a@x.com" are the same account, which
 * is what makes the unique index on email reliable.
 */
export class Email {
  private constructor(readonly value: string) {}

  static create(raw: string): Email {
    const normalised = (raw ?? '').trim().toLowerCase();

    if (normalised.length > MAX_LENGTH || !EMAIL_PATTERN.test(normalised)) {
      throw new InvalidEmail(raw);
    }

    return new Email(normalised);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
