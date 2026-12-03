import { Module } from '@nestjs/common';
import { UpdateMovieController } from './update-movie.controller';
import { UpdateMovieHandler } from './update-movie.handler';

@Module({
  controllers: [UpdateMovieController],
  providers: [UpdateMovieHandler],
})
export class UpdateMovieModule {}
