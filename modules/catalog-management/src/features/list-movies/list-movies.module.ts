import { Module } from '@nestjs/common';
import { ListMoviesController } from './list-movies.controller';
import { ListMoviesHandler } from './list-movies.handler';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [ListMoviesController],
  providers: [ListMoviesHandler, MovieReadModel, ResourceManager],
})
export class ListMoviesModule {}
