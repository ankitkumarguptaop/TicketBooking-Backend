import { Module } from '@nestjs/common';
import { ListMySessionsController } from './list-my-sessions.controller';
import { ListMySessionsHandler } from './list-my-sessions.handler';
import { AuthSessionRepository } from '../../infrastructure/repositories/auth-session.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListMySessionsController],
  providers: [ListMySessionsHandler, AuthSessionRepository, ResourceManager],
})
export class ListMySessionsModule {}
