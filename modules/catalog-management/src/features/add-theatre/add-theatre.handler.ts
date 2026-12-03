import { Injectable, NotImplementedException } from '@nestjs/common';
import { AddTheatreCommand } from './add-theatre.command';

/**
 * TODO(developer): Theatre.add(...), save.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class AddTheatreHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: AddTheatreCommand): Promise<unknown> {
    throw new NotImplementedException(
      'add-theatre: the catalog domain is not written yet',
    );
  }
}
