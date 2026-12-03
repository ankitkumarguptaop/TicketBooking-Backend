import { Module } from '@nestjs/common';
import { DeleteMovieController } from './delete-movie.controller';
import { DeleteMovieHandler } from './delete-movie.handler';

@Module({
  controllers: [DeleteMovieController],
  providers: [DeleteMovieHandler],
})
export class DeleteMovieModule {}
