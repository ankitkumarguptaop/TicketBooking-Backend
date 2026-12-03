import { Module } from '@nestjs/common';
import { GetMovieController } from './get-movie.controller';
import { GetMovieHandler } from './get-movie.handler';
import { MovieReadModel } from '../../infrastructure/repositories/movie.read-model';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  controllers: [GetMovieController],
  providers: [GetMovieHandler, MovieReadModel, ResourceManager],
})
export class GetMovieModule {}
