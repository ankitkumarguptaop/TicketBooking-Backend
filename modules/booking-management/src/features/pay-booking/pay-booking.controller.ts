import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { PayBookingHandler } from './pay-booking.handler';
import { PayBookingCommand } from './pay-booking.command';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('bookings')
export class PayBookingController {
  constructor(
    private readonly handler: PayBookingHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':booking_uuid/pay')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('booking_uuid', ParseUUIDPipe) booking_uuid: string,
  ) {
    const command = new PayBookingCommand(booking_uuid, user_uuid);
    const booking = await this.handler.handle(command);

    return this.resourceManager.item(booking, new BookingTransformer());
  }
}
