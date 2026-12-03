import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetSeatMapHandler } from './get-seat-map.handler';
import { GetSeatMapQuery } from './get-seat-map.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { ShowSeatTransformer } from '../../infrastructure/http/transformers/show-seat.transformer';

/** Public: GET /shows/:show_uuid/seat-map */
@Controller('shows')
export class GetSeatMapController {
  constructor(
    private readonly handler: GetSeatMapHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':show_uuid/seat-map')
  public async handle(@Param('show_uuid', ParseUUIDPipe) show_uuid: string) {
    const query = new GetSeatMapQuery(show_uuid);
    const seats = await this.handler.handle(query);

    return {
      show_uuid,
      seats: await this.resourceManager.collection(
        seats,
        new ShowSeatTransformer(),
      ),
    };
  }
}
