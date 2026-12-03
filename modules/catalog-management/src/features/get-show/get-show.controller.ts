import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetShowHandler } from './get-show.handler';
import { GetShowQuery } from './get-show.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowTransformer } from '../../infrastructure/http/transformers/show.transformer';

/** Public. */
@Controller('shows')
export class GetShowController {
  constructor(
    private readonly handler: GetShowHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':show_uuid')
  public async handle(@Param('show_uuid', ParseUUIDPipe) show_uuid: string) {
    const query = new GetShowQuery(show_uuid);
    const record = await this.handler.handle(query);

    return this.resourceManager.item(record, new ShowTransformer());
  }
}
