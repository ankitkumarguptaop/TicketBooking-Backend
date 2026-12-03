import { AutoScheduleShowsValidator } from './auto-schedule-shows.validator';

export class AutoScheduleShowsCommand {
  constructor(public readonly payload: AutoScheduleShowsValidator) {}
}
