export class NotifySessionRevokedCommand {
  constructor(
    public readonly session_uuid: string,
    public readonly user_uuid: string,
    public readonly reason: string,
  ) {}
}
