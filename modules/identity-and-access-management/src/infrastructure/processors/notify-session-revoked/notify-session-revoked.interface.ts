export interface NotifySessionRevokedBody {
  session_uuid: string;
  user_uuid: string;
  reason: string;
  revoked_at: string;
}
