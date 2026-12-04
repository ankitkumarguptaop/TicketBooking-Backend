import { Module } from '@nestjs/common';
import { AddScreenController } from './add-screen.controller';
import { AddScreenHandler } from './add-screen.handler';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { TheatreRepository } from '../../infrastructure/repositories/theatre.repository';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [AddScreenController],
  providers: [
    AddScreenHandler,
    ScreenRepository,
    TheatreRepository,
    TheatreReadModel,
    ResourceManager,
  ],
})
export class AddScreenModule {}
