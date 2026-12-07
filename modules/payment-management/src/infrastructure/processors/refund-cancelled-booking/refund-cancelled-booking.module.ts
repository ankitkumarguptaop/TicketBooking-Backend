import { Module } from '@nestjs/common';
import { RequestRefundModule } from '../../../features/request-refund/request-refund.module';
import { PaymentManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { RefundCancelledBookingProcessor } from './refund-cancelled-booking.processor';

@Module({
  imports: [RequestRefundModule],
  providers: [
    RefundCancelledBookingProcessor,
    PaymentManagementInboxMessageRepository,
  ],
  exports: [RefundCancelledBookingProcessor],
})
export class RefundCancelledBookingProcessorModule {}
