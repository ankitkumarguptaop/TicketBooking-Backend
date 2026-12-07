import { Module } from '@nestjs/common';
import { PAYMENT_GATEWAY } from 'modules/payment-management/src/domain/payment/interfaces/payment-gateway';
import { StripePaymentGateway } from './stripe-payment-gateway';

/** PaymentGateway port -> Stripe. Import this module wherever the gateway is needed. */
@Module({
  providers: [
    StripePaymentGateway,
    { provide: PAYMENT_GATEWAY, useExisting: StripePaymentGateway },
  ],
  exports: [PAYMENT_GATEWAY],
})
export class PaymentGatewayModule {}
