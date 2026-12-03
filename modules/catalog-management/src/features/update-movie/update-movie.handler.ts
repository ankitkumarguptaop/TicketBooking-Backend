import { Injectable, NotImplementedException } from '@nestjs/common';
import { UpdateMovieCommand } from './update-movie.command';

/**
 * TODO(developer): load the Movie by uuid, movie.update(changes), save.
 * Shape: load -> call the aggregate -> repository.save() ->
 * outboxMessageRepository.storeOutboxMessages(aggregate.getMessages()),
 * all inside @Transactional() (see identity-and-access-management).
 */
@Injectable()
export class UpdateMovieHandler {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/require-await
  async handle(command: UpdateMovieCommand): Promise<unknown> {
    throw new NotImplementedException(
      'update-movie: the catalog domain is not written yet',
    );
  }
}
