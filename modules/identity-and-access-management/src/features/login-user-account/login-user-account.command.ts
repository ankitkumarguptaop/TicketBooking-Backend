import { SessionDevice } from '../../domain/auth-session/interfaces/auth-session';
import { LoginUserAccountValidator } from './login-user-account.validator';

export class LoginUserAccountCommand {
  constructor(
    public readonly payload: LoginUserAccountValidator,
    public readonly device: SessionDevice,
  ) {}
}
