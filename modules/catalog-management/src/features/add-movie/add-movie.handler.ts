import { Injectable, NotImplementedException } from '@nestjs/common';
import { AddMovieCommand } from './add-movie.command';

/**
 * TODO(developer): Movie.add(...) with a new uuid, then save.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class AddMovieHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: AddMovieCommand): Promise<unknown> {
    throw new NotImplementedException(
      'add-movie: the catalog domain is not written yet',
    );
  }
}
