import { Injectable, NotImplementedException } from '@nestjs/common';
import { ScheduleShowCommand } from './schedule-show.command';

/**
 * TODO(developer): ShowScheduler checks overlap (runtime + cleaning gap) then Show.schedule(...); the EXCLUDE constraint is the backstop.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class ScheduleShowHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: ScheduleShowCommand): Promise<unknown> {
    throw new NotImplementedException(
      'schedule-show: the catalog domain is not written yet',
    );
  }
}
