import { Module } from '@nestjs/common';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { CancelBookingForShowProcessor } from './cancel-booking-for-show.processor';

@Module({
  providers: [
    CancelBookingForShowProcessor,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
    BookingManagementInboxMessageRepository,
  ],
  exports: [CancelBookingForShowProcessor],
})
export class CancelBookingForShowProcessorModule {}
