import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetTheatreHandler } from './get-theatre.handler';
import { GetTheatreQuery } from './get-theatre.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { TheatreTransformer } from '../../infrastructure/http/transformers/theatre.transformer';

/** Public: a theatre with its screens. */
@Controller('theatres')
export class GetTheatreController {
  constructor(
    private readonly handler: GetTheatreHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':theatre_uuid')
  public async handle(
    @Param('theatre_uuid', ParseUUIDPipe) theatre_uuid: string,
  ) {
    const query = new GetTheatreQuery(theatre_uuid);
    const record = await this.handler.handle(query);

    return this.resourceManager.item(record, new TheatreTransformer());
  }
}
