export class RevokeSessionCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly session_uuid: string,
  ) {}
}
