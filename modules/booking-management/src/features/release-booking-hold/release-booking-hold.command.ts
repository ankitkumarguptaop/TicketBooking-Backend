export class ReleaseBookingHoldCommand {
  constructor(
    public readonly booking_uuid: string,
    public readonly user_uuid: string,
  ) {}
}
