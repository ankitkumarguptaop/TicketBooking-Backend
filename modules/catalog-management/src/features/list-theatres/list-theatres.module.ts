import { Module } from '@nestjs/common';
import { ListTheatresController } from './list-theatres.controller';
import { ListTheatresHandler } from './list-theatres.handler';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListTheatresController],
  providers: [ListTheatresHandler, TheatreReadModel, ResourceManager],
})
export class ListTheatresModule {}
