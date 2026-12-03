import { Injectable, NotImplementedException } from '@nestjs/common';
import { CancelShowCommand } from './cancel-show.command';

/**
 * TODO(developer): show.cancel(reason, now) -> ShowCancelled event (booking refunds its bookings).
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class CancelShowHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: CancelShowCommand): Promise<unknown> {
    throw new NotImplementedException(
      'cancel-show: the catalog domain is not written yet',
    );
  }
}
