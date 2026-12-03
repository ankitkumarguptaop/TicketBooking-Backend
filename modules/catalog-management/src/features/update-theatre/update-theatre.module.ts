import { Module } from '@nestjs/common';
import { UpdateTheatreController } from './update-theatre.controller';
import { UpdateTheatreHandler } from './update-theatre.handler';

@Module({
  controllers: [UpdateTheatreController],
  providers: [UpdateTheatreHandler],
})
export class UpdateTheatreModule {}
