import { Module } from '@nestjs/common';
import { GetShowCancellationController } from './get-show-cancellation.controller';
import { GetShowCancellationHandler } from './get-show-cancellation.handler';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetShowCancellationController],
  providers: [
    GetShowCancellationHandler,
    BookableShowRepository,
    BookingRepository,
    ResourceManager,
  ],
})
export class GetShowCancellationModule {}
