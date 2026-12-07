import { Module } from '@nestjs/common';
import { HandleStripeWebhookController } from './handle-stripe-webhook.controller';
import { HandleStripeWebhookHandler } from './handle-stripe-webhook.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { ProcessedGatewayEventRepository } from '../../infrastructure/repositories/processed-gateway-event.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayModule } from '../../infrastructure/gateway/payment-gateway.module';

@Module({
  imports: [PaymentGatewayModule],
  controllers: [HandleStripeWebhookController],
  providers: [
    HandleStripeWebhookHandler,
    PaymentRepository,
    ProcessedGatewayEventRepository,
    PaymentManagementOutboxMessageRepository,
  ],
})
export class HandleStripeWebhookModule {}
