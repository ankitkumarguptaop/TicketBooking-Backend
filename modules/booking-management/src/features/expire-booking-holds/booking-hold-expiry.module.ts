import { Module } from '@nestjs/common';
import { BookingHoldExpiryScheduler } from './booking-hold-expiry.scheduler';
import { ExpireBookingHoldsHandler } from './expire-booking-holds.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';

/** The in-app sweep (inside the API process). */
@Module({
  providers: [
    BookingHoldExpiryScheduler,
    ExpireBookingHoldsHandler,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
  ],
})
export class BookingHoldExpiryModule {}
