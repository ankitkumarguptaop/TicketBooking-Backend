import { Module } from '@nestjs/common';
import { AddTheatreController } from './add-theatre.controller';
import { AddTheatreHandler } from './add-theatre.handler';

@Module({
  controllers: [AddTheatreController],
  providers: [AddTheatreHandler],
})
export class AddTheatreModule {}
