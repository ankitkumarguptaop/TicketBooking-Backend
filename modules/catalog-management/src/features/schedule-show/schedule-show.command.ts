import { ScheduleShowValidator } from './schedule-show.validator';

export class ScheduleShowCommand {
  constructor(public readonly payload: ScheduleShowValidator) {}
}
