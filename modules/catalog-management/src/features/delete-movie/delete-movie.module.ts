import { Module } from '@nestjs/common';
import { DeleteMovieController } from './delete-movie.controller';
import { DeleteMovieHandler } from './delete-movie.handler';
import { MovieRepository } from '../../infrastructure/repositories/movie.repository';
import { ShowRepository } from '../../infrastructure/repositories/show.repository';

@Module({
  controllers: [DeleteMovieController],
  providers: [DeleteMovieHandler, MovieRepository, ShowRepository],
})
export class DeleteMovieModule {}
