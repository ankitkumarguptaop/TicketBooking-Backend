import { Controller, Get, Query } from '@nestjs/common';
import { ListShowsHandler } from './list-shows.handler';
import { ListShowsQuery } from './list-shows.query';
import { ListShowsQueryParams } from './list-shows.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowTransformer } from '../../infrastructure/http/transformers/show.transformer';

/** Public: upcoming shows. GET /shows?city=&date=&movie_uuid=&theatre_uuid=&screen_uuid=&page=&limit= */
@Controller('shows')
export class ListShowsController {
  constructor(
    private readonly handler: ListShowsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get()
  public async handle(@Query() queryParams: ListShowsQueryParams) {
    const query = new ListShowsQuery(queryParams);
    const { total, page, limit, rows } = await this.handler.handle(query);

    return {
      total,
      page,
      limit,
      rows: await this.resourceManager.collection(rows, new ShowTransformer()),
    };
  }
}
