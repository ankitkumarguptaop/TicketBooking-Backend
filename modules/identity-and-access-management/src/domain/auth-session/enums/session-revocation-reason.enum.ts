export enum SessionRevocationReason {
  /** The user logged out on this device. */
  LOGOUT = 'logout',
  /** The user chose "log out of all devices". */
  LOGOUT_ALL = 'logout_all',
  /** The user ended this session from another device's session list. */
  REVOKED_BY_USER = 'revoked_by_user',
  /** A rotated (old) refresh token was presented again: token theft assumed. */
  REUSE_DETECTED = 'reuse_detected',
  /** The password was reset: every device must sign in with the new one. */
  PASSWORD_RESET = 'password_reset',
  /** The user behind the session no longer exists. */
  USER_GONE = 'user_gone',
  /** The user lost a role: old tokens must not keep its rights. */
  ROLE_CHANGED = 'role_changed',
}
