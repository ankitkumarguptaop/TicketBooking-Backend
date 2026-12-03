import { RegisterUserAccountValidator } from './register-user-account.validator';

export class RegisterUserAccountCommand {
  constructor(public readonly payload: RegisterUserAccountValidator) {}
}
