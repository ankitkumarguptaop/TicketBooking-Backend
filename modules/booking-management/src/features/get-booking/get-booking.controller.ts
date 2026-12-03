import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
} from '@nestjs/common';
import { GetBookingHandler } from './get-booking.handler';
import { GetBookingQuery } from './get-booking.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('bookings')
export class GetBookingController {
  constructor(
    private readonly handler: GetBookingHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get(':booking_uuid')
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('booking_uuid', ParseUUIDPipe) booking_uuid: string,
  ) {
    const query = new GetBookingQuery(booking_uuid, user_uuid);
    const booking = await this.handler.handle(query);

    return this.resourceManager.item(booking, new BookingTransformer());
  }
}
