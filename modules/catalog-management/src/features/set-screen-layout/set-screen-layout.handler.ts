import { Injectable, NotImplementedException } from '@nestjs/common';
import { SetScreenLayoutCommand } from './set-screen-layout.command';

/**
 * TODO(developer): screen.setLayout(seats): unique labels and grid positions; refuse while the screen has upcoming shows.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class SetScreenLayoutHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: SetScreenLayoutCommand): Promise<unknown> {
    throw new NotImplementedException(
      'set-screen-layout: the catalog domain is not written yet',
    );
  }
}
