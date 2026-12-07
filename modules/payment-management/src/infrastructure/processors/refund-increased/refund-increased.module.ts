import { Module } from '@nestjs/common';
import { RequestRefundModule } from '../../../features/request-refund/request-refund.module';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { RefundIncreasedProcessor } from './refund-increased.processor';

@Module({
  imports: [RequestRefundModule],
  providers: [
    RefundIncreasedProcessor,
    PaymentManagementInboxMessageRepository,
  ],
  exports: [RefundIncreasedProcessor],
})
export class RefundIncreasedProcessorModule {}
