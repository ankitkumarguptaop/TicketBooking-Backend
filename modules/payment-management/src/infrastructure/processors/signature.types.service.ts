import { Injectable } from '@nestjs/common';
import { SignatureTypes } from 'modules/shared/infrastructure/message-bus/rabbitmq/signature-types';
import { CancelPaymentProcessorModule } from './cancel-payment/cancel-payment.module';
import { CancelPaymentProcessor } from './cancel-payment/cancel-payment.processor';
import { RefundCancelledBookingProcessorModule } from './refund-cancelled-booking/refund-cancelled-booking.module';
import { RefundCancelledBookingProcessor } from './refund-cancelled-booking/refund-cancelled-booking.processor';
import { RefundIncreasedProcessorModule } from './refund-increased/refund-increased.module';
import { RefundIncreasedProcessor } from './refund-increased/refund-increased.processor';
import { RefundRejectedPaymentProcessorModule } from './refund-rejected-payment/refund-rejected-payment.module';
import { RefundRejectedPaymentProcessor } from './refund-rejected-payment/refund-rejected-payment.processor';
import { ProcessRefundProcessorModule } from './process-refund/process-refund.module';
import { ProcessRefundProcessor } from './process-refund/process-refund.processor';

/** Event / command type -> the processors payment-management runs for it. */
@Injectable()
export class PaymentManagementSignatureTypesService extends SignatureTypes {
  public signatureTypes: Record<string, any[]> = {
    'ticket-booking.booking_hold_released': [
      this.lazyLoader.handle(
        CancelPaymentProcessorModule,
        CancelPaymentProcessor,
      ),
    ],
    'ticket-booking.booking_cancelled': [
      this.lazyLoader.handle(
        RefundCancelledBookingProcessorModule,
        RefundCancelledBookingProcessor,
      ),
    ],
    'ticket-booking.booking_refund_increased': [
      this.lazyLoader.handle(
        RefundIncreasedProcessorModule,
        RefundIncreasedProcessor,
      ),
    ],
    'ticket-booking.booking_rejected': [
      this.lazyLoader.handle(
        RefundRejectedPaymentProcessorModule,
        RefundRejectedPaymentProcessor,
      ),
    ],
    'ticket-booking.process_refund': [
      this.lazyLoader.handle(
        ProcessRefundProcessorModule,
        ProcessRefundProcessor,
      ),
    ],
  };
}
