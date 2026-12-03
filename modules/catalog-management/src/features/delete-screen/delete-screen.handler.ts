import { Injectable, NotImplementedException } from '@nestjs/common';
import { DeleteScreenCommand } from './delete-screen.command';

/**
 * TODO(developer): delete a screen that has no shows.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class DeleteScreenHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: DeleteScreenCommand): Promise<unknown> {
    throw new NotImplementedException(
      'delete-screen: the catalog domain is not written yet',
    );
  }
}
