export class GetBookingQuery {
  constructor(
    public readonly booking_uuid: string,
    public readonly user_uuid: string,
  ) {}
}
