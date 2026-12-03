export interface AuthSessionResponse {
  uuid: string;
  device_name: string | null;
  user_agent: string | null;
  ip_address: string | null;
  created_at: Date;
  last_used_at: Date;
  expires_at: Date;
  /** True for the session making this request. */
  current: boolean;
}
