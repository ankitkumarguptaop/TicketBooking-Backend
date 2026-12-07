import { Module } from '@nestjs/common';
import { BookingManagementMessageDestinationModule } from './infrastructure/message-bus/booking-management.message-destination.module';
import { BookingHoldExpiryModule } from './features/expire-booking-holds/booking-hold-expiry.module';
import { CreateBookingModule } from './features/create-booking/create-booking.module';
import { ReleaseBookingHoldModule } from './features/release-booking-hold/release-booking-hold.module';
import { CancelBookingModule } from './features/cancel-booking/cancel-booking.module';
import { GetBookingModule } from './features/get-booking/get-booking.module';
import { ListMyBookingsModule } from './features/list-my-bookings/list-my-bookings.module';
import { GetSeatMapModule } from './features/get-seat-map/get-seat-map.module';
import { GetShowCancellationModule } from './features/get-show-cancellation/get-show-cancellation.module';

@Module({
  imports: [
    BookingManagementMessageDestinationModule,
    CreateBookingModule,
    ReleaseBookingHoldModule,
    CancelBookingModule,
    GetBookingModule,
    ListMyBookingsModule,
    GetSeatMapModule,
    GetShowCancellationModule,
    BookingHoldExpiryModule,
  ],
})
export class BookingManagementModule {}
