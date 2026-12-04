import { Module } from '@nestjs/common';
import { GetSeatMapController } from './get-seat-map.controller';
import { GetSeatMapHandler } from './get-seat-map.handler';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookableShowRepository } from '../../infrastructure/repositories/bookable-show.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetSeatMapController],
  providers: [
    GetSeatMapHandler,
    ShowSeatRepository,
    BookableShowRepository,
    ResourceManager,
  ],
})
export class GetSeatMapModule {}
