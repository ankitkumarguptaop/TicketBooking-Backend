export class HandleStripeWebhookCommand {
  constructor(
    /** The exact bytes Stripe signed: a re-serialised JSON body would fail the check. */
    public readonly raw_body: Buffer,
    public readonly signature: string | undefined,
  ) {}
}
