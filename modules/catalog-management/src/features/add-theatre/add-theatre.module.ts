import { Module } from '@nestjs/common';
import { AddTheatreController } from './add-theatre.controller';
import { AddTheatreHandler } from './add-theatre.handler';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [AddTheatreController],
  providers: [
    AddTheatreHandler,
    TheatreRepository,
    TheatreReadModel,
    ResourceManager,
  ],
})
export class AddTheatreModule {}
