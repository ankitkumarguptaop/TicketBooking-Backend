import { Injectable } from '@nestjs/common';
import { SignatureTypes } from 'modules/shared/infrastructure/message-bus/rabbitmq/signature-types';
import { CreateShowSeatsProcessorModule } from './create-show-seats/create-show-seats.module';
import { CreateShowSeatsProcessor } from './create-show-seats/create-show-seats.processor';
import { StopShowSalesProcessorModule } from './stop-show-sales/stop-show-sales.module';
import { StopShowSalesProcessor } from './stop-show-sales/stop-show-sales.processor';
import { CancelBookingForShowProcessorModule } from './cancel-booking-for-show/cancel-booking-for-show.module';
import { CancelBookingForShowProcessor } from './cancel-booking-for-show/cancel-booking-for-show.processor';
import { SettleBookingPaymentProcessorModule } from './settle-booking-payment/settle-booking-payment.module';
import { SettleBookingPaymentProcessor } from './settle-booking-payment/settle-booking-payment.processor';

/** Event / command type -> the processors booking-management runs for it. */
@Injectable()
export class BookingManagementSignatureTypesService extends SignatureTypes {
  public signatureTypes: Record<string, any[]> = {
    'ticket-booking.show_scheduled': [
      this.lazyLoader.handle(
        CreateShowSeatsProcessorModule,
        CreateShowSeatsProcessor,
      ),
    ],
    'ticket-booking.show_cancelled': [
      this.lazyLoader.handle(
        StopShowSalesProcessorModule,
        StopShowSalesProcessor,
      ),
    ],
    'ticket-booking.cancel_booking_for_show': [
      this.lazyLoader.handle(
        CancelBookingForShowProcessorModule,
        CancelBookingForShowProcessor,
      ),
    ],
    'ticket-booking.payment_succeeded': [
      this.lazyLoader.handle(
        SettleBookingPaymentProcessorModule,
        SettleBookingPaymentProcessor,
      ),
    ],
  };
}
