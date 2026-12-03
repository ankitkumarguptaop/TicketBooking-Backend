import { Injectable, NotImplementedException } from '@nestjs/common';
import { DeleteMovieCommand } from './delete-movie.command';

/**
 * TODO(developer): delete a movie that has no shows (the show FK is ON DELETE RESTRICT).
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class DeleteMovieHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: DeleteMovieCommand): Promise<unknown> {
    throw new NotImplementedException(
      'delete-movie: the catalog domain is not written yet',
    );
  }
}
