import { Module } from '@nestjs/common';
import { SetScreenLayoutController } from './set-screen-layout.controller';
import { SetScreenLayoutHandler } from './set-screen-layout.handler';
import { ScreenRepository } from '../../infrastructure/repositories/screen.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [SetScreenLayoutController],
  providers: [
    SetScreenLayoutHandler,
    ScreenRepository,
    ShowRepository,
    TheatreReadModel,
    CatalogManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class SetScreenLayoutModule {}
