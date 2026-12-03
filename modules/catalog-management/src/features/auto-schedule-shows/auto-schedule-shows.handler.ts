import { Injectable, NotImplementedException } from '@nestjs/common';
import { AutoScheduleShowsCommand } from './auto-schedule-shows.command';

/**
 * TODO(developer): fill each day of the range back-to-back (runtime + cleaning gap) between first and last show time.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class AutoScheduleShowsHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: AutoScheduleShowsCommand): Promise<unknown> {
    throw new NotImplementedException(
      'auto-schedule-shows: the catalog domain is not written yet',
    );
  }
}
