import { Module } from '@nestjs/common';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { SettleBookingPaymentProcessor } from './settle-booking-payment.processor';

@Module({
  providers: [
    SettleBookingPaymentProcessor,
    BookingRepository,
    ShowSeatRepository,
    BookableShowRepository,
    BookingManagementOutboxMessageRepository,
    BookingManagementInboxMessageRepository,
  ],
  exports: [SettleBookingPaymentProcessor],
})
export class SettleBookingPaymentProcessorModule {}
