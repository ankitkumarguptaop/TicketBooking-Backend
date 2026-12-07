import { Module } from '@nestjs/common';
import { CancelPaymentModule } from '../../../features/cancel-payment/cancel-payment.module';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { CancelPaymentProcessor } from './cancel-payment.processor';

@Module({
  imports: [CancelPaymentModule],
  providers: [CancelPaymentProcessor, PaymentManagementInboxMessageRepository],
  exports: [CancelPaymentProcessor],
})
export class CancelPaymentProcessorModule {}
