export class ResetPasswordCommand {
  constructor(
    public readonly email: string,
    public readonly code: string,
    public readonly new_password: string,
    /** Changing (signed in) keeps this session; resetting (forgot) keeps none. */
    public readonly keep_session_uuid?: string,
  ) {}
}
