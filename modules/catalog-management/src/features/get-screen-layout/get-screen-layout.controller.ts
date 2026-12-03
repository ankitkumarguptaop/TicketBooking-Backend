import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetScreenLayoutHandler } from './get-screen-layout.handler';
import { GetScreenLayoutQuery } from './get-screen-layout.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ScreenLayoutTransformer } from '../../infrastructure/http/transformers/screen-layout.transformer';

/** Public: the seat grid of one screen. */
@Controller('screens')
export class GetScreenLayoutController {
  constructor(
    private readonly handler: GetScreenLayoutHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':screen_uuid/layout')
  public async handle(
    @Param('screen_uuid', ParseUUIDPipe) screen_uuid: string,
  ) {
    const query = new GetScreenLayoutQuery(screen_uuid);
    const record = await this.handler.handle(query);

    return this.resourceManager.item(record, new ScreenLayoutTransformer());
  }
}
