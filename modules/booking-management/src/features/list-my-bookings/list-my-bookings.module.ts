import { Module } from '@nestjs/common';
import { ListMyBookingsController } from './list-my-bookings.controller';
import { ListMyBookingsHandler } from './list-my-bookings.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListMyBookingsController],
  providers: [ListMyBookingsHandler, BookingRepository, ResourceManager],
})
export class ListMyBookingsModule {}
