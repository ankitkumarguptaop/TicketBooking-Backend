export class CancelAdminAccessRequestCommand {
  constructor(
    public readonly request_uuid: string,
    public readonly user_uuid: string,
  ) {}
}
