import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetMovieHandler } from './get-movie.handler';
import { GetMovieQuery } from './get-movie.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { MovieTransformer } from '../../infrastructure/http/transformers/movie.transformer';

/** Public: anyone browsing can see a movie. */
@Controller('movies')
export class GetMovieController {
  constructor(
    private readonly handler: GetMovieHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':movie_uuid')
  public async handle(@Param('movie_uuid', ParseUUIDPipe) movie_uuid: string) {
    const query = new GetMovieQuery(movie_uuid);
    const record = await this.handler.handle(query);

    return this.resourceManager.item(record, new MovieTransformer());
  }
}
