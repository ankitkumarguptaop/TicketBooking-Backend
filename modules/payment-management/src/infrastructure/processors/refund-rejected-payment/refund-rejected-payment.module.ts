import { Module } from '@nestjs/common';
import { RequestRefundModule } from '../../../features/request-refund/request-refund.module';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { RefundRejectedPaymentProcessor } from './refund-rejected-payment.processor';

@Module({
  imports: [RequestRefundModule],
  providers: [
    RefundRejectedPaymentProcessor,
    PaymentManagementInboxMessageRepository,
  ],
  exports: [RefundRejectedPaymentProcessor],
})
export class RefundRejectedPaymentProcessorModule {}
