import { Module } from '@nestjs/common';
import { AutoScheduleShowsController } from './auto-schedule-shows.controller';
import { AutoScheduleShowsHandler } from './auto-schedule-shows.handler';

@Module({
  controllers: [AutoScheduleShowsController],
  providers: [AutoScheduleShowsHandler],
})
export class AutoScheduleShowsModule {}
