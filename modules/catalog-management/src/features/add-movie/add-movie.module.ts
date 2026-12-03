import { Module } from '@nestjs/common';
import { AddMovieController } from './add-movie.controller';
import { AddMovieHandler } from './add-movie.handler';

@Module({
  controllers: [AddMovieController],
  providers: [AddMovieHandler],
})
export class AddMovieModule {}
