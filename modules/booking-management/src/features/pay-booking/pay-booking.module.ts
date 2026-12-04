import { Module } from '@nestjs/common';
import { PayBookingController } from './pay-booking.controller';
import { PayBookingHandler } from './pay-booking.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [PayBookingController],
  providers: [
    PayBookingHandler,
    BookingRepository,
    ShowSeatRepository,
    BookableShowRepository,
    BookingManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class PayBookingModule {}
