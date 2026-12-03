import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { AuthSession } from 'modules/identity-and-access-management/src/domain/auth-session/auth-session';
import { AuthSessionResponse } from '../responses/auth-session.response';

export class AuthSessionTransformer extends Transformer<
  AuthSession,
  AuthSessionResponse
> {
  constructor(private readonly current_session_uuid: string) {
    super();
  }

  transform(session: AuthSession): AuthSessionResponse {
    return {
      uuid: session.uuid,
      device_name: session.device_name,
      user_agent: session.user_agent,
      ip_address: session.ip_address,
      created_at: session.created_at,
      last_used_at: session.last_used_at,
      expires_at: session.idle_expires_at,
      current: session.uuid === this.current_session_uuid,
    };
  }
}
