import { Module } from '@nestjs/common';
import { PaymentManagementMessageDestinationModule } from './infrastructure/message-bus/payment-management.message-destination.module';
import { StartPaymentModule } from './features/start-payment/start-payment.module';
import { GetPaymentModule } from './features/get-payment/get-payment.module';
import { HandleStripeWebhookModule } from './features/handle-stripe-webhook/handle-stripe-webhook.module';

@Module({
  imports: [
    PaymentManagementMessageDestinationModule,
    StartPaymentModule,
    GetPaymentModule,
    HandleStripeWebhookModule,
  ],
})
export class PaymentManagementModule {}
