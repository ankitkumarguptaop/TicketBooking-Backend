import { Body, Controller, Header, Post, UseGuards } from '@nestjs/common';
import { StartPaymentHandler } from './start-payment.handler';
import { StartPaymentCommand } from './start-payment.command';
import { StartPaymentValidator } from './start-payment.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import { StartedPaymentTransformer } from '../../infrastructure/http/transformers/started-payment.transformer';

/**
 * POST /payments { booking_uuid }. Idempotent by booking: calling it again
 * returns the same payment and the same Stripe Checkout page, so no
 * Idempotency-Key store is needed here. The browser only gets a URL to go to.
 */
@Controller('payments')
export class StartPaymentController {
  constructor(
    private readonly handler: StartPaymentHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post()
  @UseGuards(AuthenticationGuard)
  @Header('Cache-Control', 'no-store')
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @CurrentUser('email') user_email: string,
    @Body() body: StartPaymentValidator,
  ) {
    const command = new StartPaymentCommand(user_uuid, user_email, body);
    const started = await this.handler.handle(command);

    return this.resourceManager.item(started, new StartedPaymentTransformer());
  }
}
