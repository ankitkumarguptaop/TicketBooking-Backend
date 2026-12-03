import { Injectable, NotImplementedException } from '@nestjs/common';
import { AddScreenCommand } from './add-screen.command';

/**
 * TODO(developer): Screen.add(theatre_uuid, name); the name is unique per theatre.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class AddScreenHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: AddScreenCommand): Promise<unknown> {
    throw new NotImplementedException(
      'add-screen: the catalog domain is not written yet',
    );
  }
}
