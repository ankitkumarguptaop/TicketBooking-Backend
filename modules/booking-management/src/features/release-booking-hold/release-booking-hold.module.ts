import { Module } from '@nestjs/common';
import { ReleaseBookingHoldController } from './release-booking-hold.controller';
import { ReleaseBookingHoldHandler } from './release-booking-hold.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ReleaseBookingHoldController],
  providers: [
    ReleaseBookingHoldHandler,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class ReleaseBookingHoldModule {}
