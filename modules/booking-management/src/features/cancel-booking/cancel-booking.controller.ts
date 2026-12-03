import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CancelBookingHandler } from './cancel-booking.handler';
import { CancelBookingCommand } from './cancel-booking.command';
import { CancelBookingValidator } from './cancel-booking.validator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('bookings')
export class CancelBookingController {
  constructor(
    private readonly handler: CancelBookingHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':booking_uuid/cancel')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('booking_uuid', ParseUUIDPipe) booking_uuid: string,
    @Body() body: CancelBookingValidator,
  ) {
    const command = new CancelBookingCommand(booking_uuid, user_uuid, body);
    const booking = await this.handler.handle(command);

    return this.resourceManager.item(booking, new BookingTransformer());
  }
}
