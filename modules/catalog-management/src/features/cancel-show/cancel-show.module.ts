import { Module } from '@nestjs/common';
import { CancelShowController } from './cancel-show.controller';
import { CancelShowHandler } from './cancel-show.handler';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [CancelShowController],
  providers: [
    CancelShowHandler,
    ShowRepository,
    ShowReadModel,
    CatalogManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class CancelShowModule {}
