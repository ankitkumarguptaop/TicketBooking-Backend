import { Module } from '@nestjs/common';
import { PaymentManagementMessageDestinationModule } from './infrastructure/message-bus/payment-management.message-destination.module';
import { StartPaymentModule } from './features/start-payment/start-payment.module';
import { GetPaymentModule } from './features/get-payment/get-payment.module';
import { HandleStripeWebhookModule } from './features/handle-stripe-webhook/handle-stripe-webhook.module';

/**
 * Payment context (generic subdomain): Payment owns its refunds.
 * HTTP: POST /payments, GET /payments/:payment_uuid, POST /payments/webhooks/stripe.
 * Consumers (handle-messages --module payment-management): cancel the intent
 * when a hold ends, refund on booking_cancelled / booking_refund_increased /
 * booking_rejected, process_refund. CLI: reconcile:payments.
 */
@Module({
  imports: [
    PaymentManagementMessageDestinationModule,
    StartPaymentModule,
    GetPaymentModule,
    HandleStripeWebhookModule,
  ],
})
export class PaymentManagementModule {}
