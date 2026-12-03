import { Module } from '@nestjs/common';
import { CreateBookingController } from './create-booking.controller';
import { CreateBookingHandler } from './create-booking.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [CreateBookingController],
  providers: [
    CreateBookingHandler,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class CreateBookingModule {}
