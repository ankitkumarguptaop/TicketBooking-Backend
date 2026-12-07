export class CancelPaymentCommand {
  constructor(public readonly booking_uuid: string) {}
}
