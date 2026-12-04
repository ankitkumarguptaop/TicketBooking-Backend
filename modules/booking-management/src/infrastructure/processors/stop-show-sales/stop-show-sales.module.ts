import { Module } from '@nestjs/common';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { BookingManagementOutboxMessageRepository } from '../../repositories/outbox-message.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookingRepository } from '../../repositories/booking.repository';
import { StopShowSalesProcessor } from './stop-show-sales.processor';

@Module({
  providers: [
    StopShowSalesProcessor,
    BookableShowRepository,
    ShowSeatRepository,
    BookingRepository,
    BookingManagementOutboxMessageRepository,
    BookingManagementInboxMessageRepository,
  ],
  exports: [StopShowSalesProcessor],
})
export class StopShowSalesProcessorModule {}
