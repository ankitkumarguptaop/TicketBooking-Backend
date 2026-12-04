import { Module } from '@nestjs/common';
import { UpdateMovieController } from './update-movie.controller';
import { UpdateMovieHandler } from './update-movie.handler';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [UpdateMovieController],
  providers: [
    UpdateMovieHandler,
    MovieRepository,
    ShowRepository,
    MovieReadModel,
    ResourceManager,
  ],
})
export class UpdateMovieModule {}
