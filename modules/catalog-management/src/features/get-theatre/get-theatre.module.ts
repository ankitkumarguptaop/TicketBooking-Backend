import { Module } from '@nestjs/common';
import { GetTheatreController } from './get-theatre.controller';
import { GetTheatreHandler } from './get-theatre.handler';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetTheatreController],
  providers: [GetTheatreHandler, TheatreReadModel, ResourceManager],
})
export class GetTheatreModule {}
