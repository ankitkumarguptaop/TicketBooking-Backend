import { Module } from '@nestjs/common';
import { RequestRefundHandler } from './request-refund.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/** No controller: refunds are asked for by booking's events, not by HTTP. */
@Module({
  providers: [
    RequestRefundHandler,
    PaymentRepository,
    PaymentManagementOutboxMessageRepository,
  ],
  exports: [RequestRefundHandler],
})
export class RequestRefundModule {}
