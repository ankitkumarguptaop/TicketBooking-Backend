import { Module } from '@nestjs/common';
import { AutoScheduleShowsController } from './auto-schedule-shows.controller';
import { AutoScheduleShowsHandler } from './auto-schedule-shows.handler';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [AutoScheduleShowsController],
  providers: [
    AutoScheduleShowsHandler,
    MovieRepository,
    ScreenRepository,
    ShowRepository,
    ShowReadModel,
    CatalogManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class AutoScheduleShowsModule {}
