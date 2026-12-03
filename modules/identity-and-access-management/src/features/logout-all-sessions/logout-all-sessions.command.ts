import { SessionRevocationReason } from '../../domain/auth-session/enums/session-revocation-reason.enum';

/**
 * Ends every active session of one user. Also used by password reset
 * (keeping the current session on a password change) and by the consumer
 * of admin_role_revoked.
 */
export class LogoutAllSessionsCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly reason: SessionRevocationReason = SessionRevocationReason.LOGOUT_ALL,
    public readonly keep_session_uuid?: string,
  ) {}
}
