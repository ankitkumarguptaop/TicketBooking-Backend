import {
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { HandleStripeWebhookHandler } from './handle-stripe-webhook.handler';
import { HandleStripeWebhookCommand } from './handle-stripe-webhook.command';

/**
 * Called by Stripe, not by users: no AuthenticationGuard. The
 * Stripe-Signature header is the authentication. main.ts keeps the raw
 * body for this path (rawBody), because the signature covers the exact bytes.
 */
@Controller('payments/webhooks')
export class HandleStripeWebhookController {
  constructor(private readonly handler: HandleStripeWebhookHandler) {}

  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  public async handle(
    @Req() request: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string | undefined,
  ) {
    await this.handler.handle(
      new HandleStripeWebhookCommand(
        request.rawBody ?? Buffer.alloc(0),
        signature,
      ),
    );
    return { received: true };
  }
}
