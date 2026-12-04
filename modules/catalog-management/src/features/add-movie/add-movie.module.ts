import { Module } from '@nestjs/common';
import { AddMovieController } from './add-movie.controller';
import { AddMovieHandler } from './add-movie.handler';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { CatalogManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [AddMovieController],
  providers: [
    AddMovieHandler,
    MovieRepository,
    MovieReadModel,
    CatalogManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class AddMovieModule {}
