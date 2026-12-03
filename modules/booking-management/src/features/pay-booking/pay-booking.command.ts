export class PayBookingCommand {
  constructor(
    public readonly booking_uuid: string,
    public readonly user_uuid: string,
  ) {}
}
