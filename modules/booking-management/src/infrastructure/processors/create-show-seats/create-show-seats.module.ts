import { Module } from '@nestjs/common';
import { BookingManagementInboxMessageRepository } from '../../repositories/inbox-message.repository';
import { ShowSeatRepository } from '../../repositories/show-seat.repository';
import { BookableShowRepository } from '../../repositories/bookable-show.repository';
import { CreateShowSeatsProcessor } from './create-show-seats.processor';

@Module({
  providers: [
    CreateShowSeatsProcessor,
    BookableShowRepository,
    ShowSeatRepository,
    BookingManagementInboxMessageRepository,
  ],
  exports: [CreateShowSeatsProcessor],
})
export class CreateShowSeatsProcessorModule {}
