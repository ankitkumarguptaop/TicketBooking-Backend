import { Module } from '@nestjs/common';
import { ProcessRefundHandler } from './process-refund.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayModule } from '../../infrastructure/gateway/payment-gateway.module';

@Module({
  imports: [PaymentGatewayModule],
  providers: [
    ProcessRefundHandler,
    PaymentRepository,
    PaymentManagementOutboxMessageRepository,
  ],
  exports: [ProcessRefundHandler],
})
export class ProcessRefundModule {}
