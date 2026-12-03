import { Module } from '@nestjs/common';
import { ScheduleShowController } from './schedule-show.controller';
import { ScheduleShowHandler } from './schedule-show.handler';

@Module({
  controllers: [ScheduleShowController],
  providers: [ScheduleShowHandler],
})
export class ScheduleShowModule {}
