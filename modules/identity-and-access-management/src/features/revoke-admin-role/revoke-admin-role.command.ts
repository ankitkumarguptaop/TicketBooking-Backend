export class RevokeAdminRoleCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly revoked_by_uuid: string,
  ) {}
}
