import { Module } from '@nestjs/common';
import { ListShowsController } from './list-shows.controller';
import { ListShowsHandler } from './list-shows.handler';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListShowsController],
  providers: [ListShowsHandler, ShowReadModel, ResourceManager],
})
export class ListShowsModule {}
