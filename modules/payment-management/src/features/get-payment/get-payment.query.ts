export class GetPaymentQuery {
  constructor(
    public readonly payment_uuid: string,
    public readonly user_uuid: string,
  ) {}
}
