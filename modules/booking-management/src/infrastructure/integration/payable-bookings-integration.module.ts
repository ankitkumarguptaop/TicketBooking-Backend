import { Module } from '@nestjs/common';
import { MikroOrmPayableBookings } from './mikro-orm-payable-bookings';
import { BookingRepository } from '../repositories/booking.repository';

@Module({
  providers: [MikroOrmPayableBookings, BookingRepository],
  exports: [MikroOrmPayableBookings],
})
export class PayableBookingsIntegrationModule {}
