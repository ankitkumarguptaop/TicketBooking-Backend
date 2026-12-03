import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ListMyBookingsHandler } from './list-my-bookings.handler';
import { ListMyBookingsQuery } from './list-my-bookings.query';
import { ListMyBookingsQueryParams } from './list-my-bookings.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('bookings')
export class ListMyBookingsController {
  constructor(
    private readonly handler: ListMyBookingsHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get()
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Query() queryParams: ListMyBookingsQueryParams,
  ) {
    const query = new ListMyBookingsQuery(user_uuid, queryParams);
    const { total, page, limit, rows } = await this.handler.handle(query);

    return {
      total,
      page,
      limit,
      rows: await this.resourceManager.collection(
        rows,
        new BookingTransformer(),
      ),
    };
  }
}
