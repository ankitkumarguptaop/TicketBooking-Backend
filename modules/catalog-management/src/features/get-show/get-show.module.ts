import { Module } from '@nestjs/common';
import { GetShowController } from './get-show.controller';
import { GetShowHandler } from './get-show.handler';
import { ShowReadModel } from '../../infrastructure/repositories/show.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetShowController],
  providers: [GetShowHandler, ShowReadModel, ResourceManager],
})
export class GetShowModule {}
