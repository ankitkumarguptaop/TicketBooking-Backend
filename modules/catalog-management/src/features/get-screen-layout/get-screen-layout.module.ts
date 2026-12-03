import { Module } from '@nestjs/common';
import { GetScreenLayoutController } from './get-screen-layout.controller';
import { GetScreenLayoutHandler } from './get-screen-layout.handler';
import { TheatreReadModel } from '../../infrastructure/repositories/theatre.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetScreenLayoutController],
  providers: [GetScreenLayoutHandler, TheatreReadModel, ResourceManager],
})
export class GetScreenLayoutModule {}
