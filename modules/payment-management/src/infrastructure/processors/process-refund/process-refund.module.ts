import { Module } from '@nestjs/common';
import { ProcessRefundModule } from '../../../features/process-refund/process-refund.module';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { ProcessRefundProcessor } from './process-refund.processor';

@Module({
  imports: [ProcessRefundModule],
  providers: [ProcessRefundProcessor, PaymentManagementInboxMessageRepository],
  exports: [ProcessRefundProcessor],
})
export class ProcessRefundProcessorModule {}
