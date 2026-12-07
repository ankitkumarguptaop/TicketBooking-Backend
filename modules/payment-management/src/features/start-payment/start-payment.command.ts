import { StartPaymentValidator } from './start-payment.validator';

export class StartPaymentCommand {
  constructor(
    public readonly user_uuid: string,
    public readonly payload: StartPaymentValidator,
  ) {}
}
