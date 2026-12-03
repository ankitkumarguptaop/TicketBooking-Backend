import { Controller, Get, Query } from '@nestjs/common';
import { ListMoviesHandler } from './list-movies.handler';
import { ListMoviesQuery } from './list-movies.query';
import { ListMoviesQueryParams } from './list-movies.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { MovieTransformer } from '../../infrastructure/http/transformers/movie.transformer';

/** Public: GET /movies?search=&language=&genre=&certificate=&page=&limit= */
@Controller('movies')
export class ListMoviesController {
  constructor(
    private readonly handler: ListMoviesHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get()
  public async handle(@Query() queryParams: ListMoviesQueryParams) {
    const query = new ListMoviesQuery(queryParams);
    const { total, page, limit, rows } = await this.handler.handle(query);

    return {
      total,
      page,
      limit,
      rows: await this.resourceManager.collection(rows, new MovieTransformer()),
    };
  }
}
