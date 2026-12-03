import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ReleaseBookingHoldHandler } from './release-booking-hold.handler';
import { ReleaseBookingHoldCommand } from './release-booking-hold.command';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('bookings')
export class ReleaseBookingHoldController {
  constructor(
    private readonly handler: ReleaseBookingHoldHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':booking_uuid/release-hold')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('booking_uuid', ParseUUIDPipe) booking_uuid: string,
  ) {
    const command = new ReleaseBookingHoldCommand(booking_uuid, user_uuid);
    const booking = await this.handler.handle(command);

    return this.resourceManager.item(booking, new BookingTransformer());
  }
}
