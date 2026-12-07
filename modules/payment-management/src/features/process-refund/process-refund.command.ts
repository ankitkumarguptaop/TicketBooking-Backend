export class ProcessRefundCommand {
  constructor(
    public readonly payment_uuid: string,
    public readonly refund_uuid: string,
  ) {}
}
