import { Module } from '@nestjs/common';
import { ScheduleShowController } from './schedule-show.controller';
import { ScheduleShowHandler } from './schedule-show.handler';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ScheduleShowController],
  providers: [
    ScheduleShowHandler,
    ShowRepository,
    MovieReadModel,
    TheatreReadModel,
    ShowReadModel,
    CatalogManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class ScheduleShowModule {}
