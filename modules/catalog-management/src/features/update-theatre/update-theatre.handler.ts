import { Injectable, NotImplementedException } from '@nestjs/common';
import { UpdateTheatreCommand } from './update-theatre.command';

/**
 * TODO(developer): load the Theatre, theatre.update(changes), save.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class UpdateTheatreHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: UpdateTheatreCommand): Promise<unknown> {
    throw new NotImplementedException(
      'update-theatre: the catalog domain is not written yet',
    );
  }
}
