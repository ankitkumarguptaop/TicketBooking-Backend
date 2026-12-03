import { Module } from '@nestjs/common';
import { CancelBookingController } from './cancel-booking.controller';
import { CancelBookingHandler } from './cancel-booking.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [CancelBookingController],
  providers: [
    CancelBookingHandler,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class CancelBookingModule {}
