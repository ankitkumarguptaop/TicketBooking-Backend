import { Controller, Get, Query } from '@nestjs/common';
import { ListTheatresHandler } from './list-theatres.handler';
import { ListTheatresQuery } from './list-theatres.query';
import { ListTheatresQueryParams } from './list-theatres.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { TheatreTransformer } from '../../infrastructure/http/transformers/theatre.transformer';

/** Public: GET /theatres?city=&search=&page=&limit= */
@Controller('theatres')
export class ListTheatresController {
  constructor(
    private readonly handler: ListTheatresHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get()
  public async handle(@Query() queryParams: ListTheatresQueryParams) {
    const query = new ListTheatresQuery(queryParams);
    const { total, page, limit, rows } = await this.handler.handle(query);

    return {
      total,
      page,
      limit,
      rows: await this.resourceManager.collection(
        rows,
        new TheatreTransformer(),
      ),
    };
  }
}
