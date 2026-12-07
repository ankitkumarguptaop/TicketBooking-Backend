import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { GetPaymentHandler } from './get-payment.handler';
import { GetPaymentQuery } from './get-payment.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';
import { PaymentTransformer } from '../../infrastructure/http/transformers/payment.transformer';

@Controller('payments')
export class GetPaymentController {
  constructor(
    private readonly handler: GetPaymentHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':payment_uuid')
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('payment_uuid', ParseUUIDPipe) payment_uuid: string,
  ) {
    const payment = await this.handler.handle(
      new GetPaymentQuery(payment_uuid, user_uuid),
    );
    return this.resourceManager.item(payment, new PaymentTransformer());
  }
}
