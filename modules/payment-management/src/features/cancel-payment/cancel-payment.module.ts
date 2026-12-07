import { Module } from '@nestjs/common';
import { CancelPaymentHandler } from './cancel-payment.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayModule } from '../../infrastructure/gateway/payment-gateway.module';

@Module({
  imports: [PaymentGatewayModule],
  providers: [
    CancelPaymentHandler,
    PaymentRepository,
    PaymentManagementOutboxMessageRepository,
  ],
  exports: [CancelPaymentHandler],
})
export class CancelPaymentModule {}
