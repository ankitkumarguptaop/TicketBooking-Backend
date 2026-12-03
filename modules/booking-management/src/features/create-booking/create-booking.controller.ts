import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CreateBookingHandler } from './create-booking.handler';
import { CreateBookingCommand } from './create-booking.command';
import { CreateBookingValidator } from './create-booking.validator';
import { IdempotencyKey } from '../../infrastructure/http/decorators/idempotency-key.decorator';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { BookingTransformer } from '../../infrastructure/http/transformers/booking.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

/** POST /bookings with an Idempotency-Key header. */
@Controller('bookings')
export class CreateBookingController {
  constructor(
    private readonly handler: CreateBookingHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post()
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Body() body: CreateBookingValidator,
    @IdempotencyKey() idempotency_key: string,
  ) {
    const command = new CreateBookingCommand(user_uuid, body, idempotency_key);
    const booking = await this.handler.handle(command);

    return this.resourceManager.item(booking, new BookingTransformer());
  }
}
