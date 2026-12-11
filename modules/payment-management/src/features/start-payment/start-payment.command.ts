import { StartPaymentValidator } from './start-payment.validator';

export class StartPaymentCommand {
  constructor(
    public readonly user_uuid: string,
    /** From the access token, never from the body: pre-fills Stripe's payment page. */
    public readonly user_email: string,
    public readonly payload: StartPaymentValidator,
  ) {}
}
