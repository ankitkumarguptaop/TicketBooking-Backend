import { Module } from '@nestjs/common';
import { GetBookingController } from './get-booking.controller';
import { GetBookingHandler } from './get-booking.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetBookingController],
  providers: [GetBookingHandler, BookingRepository, ResourceManager],
})
export class GetBookingModule {}
