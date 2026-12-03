import type { AuthenticatedUser } from './authenticated-user.interface';

export const ACCESS_TOKEN_AUTHENTICATOR = Symbol('ACCESS_TOKEN_AUTHENTICATOR');

/**
 * Turns an access token into the user behind it, or null when the token is
 * invalid, expired, or its session has ended. Implemented by
 * identity-and-access-management; every other module only sees this port.
 */
export interface AccessTokenAuthenticator {
  authenticate(token: string): Promise<AuthenticatedUser | null>;
}
