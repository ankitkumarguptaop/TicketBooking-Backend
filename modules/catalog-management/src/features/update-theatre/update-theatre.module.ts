import { Module } from '@nestjs/common';
import { UpdateTheatreController } from './update-theatre.controller';
import { UpdateTheatreHandler } from './update-theatre.handler';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [UpdateTheatreController],
  providers: [
    UpdateTheatreHandler,
    TheatreRepository,
    TheatreReadModel,
    ResourceManager,
  ],
})
export class UpdateTheatreModule {}
