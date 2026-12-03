export const VERIFICATION_TOKEN_SERVICE = Symbol('VERIFICATION_TOKEN_SERVICE');

export interface IssuedVerificationToken {
  token: string;
  expires_at: Date;
}

/**
 * Short-lived token (cookie) that lets a user who just registered, or who
 * signed in with an unverified email, verify it without being logged in.
 */
export interface VerificationTokenService {
  issue(user_uuid: string): Promise<IssuedVerificationToken>;
  verify(token: unknown): Promise<string | null>;
}
