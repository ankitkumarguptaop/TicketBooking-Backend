import { Logger } from '@nestjs/common';
import { Command, CommandRunner } from 'nest-commander';
import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import { ExpireBookingHoldsHandler } from './expire-booking-holds.handler';

/** One sweep, for a cron job: `npm run expire:booking-holds`. */
@Command({
  name: 'expire:booking-holds',
  description: 'Free the seats of bookings whose hold ran out',
})
export class ExpireBookingHolds extends CommandRunner {
  private readonly logger = new Logger(ExpireBookingHolds.name);

  constructor(
    private readonly orm: MikroORM,
    private readonly handler: ExpireBookingHoldsHandler,
  ) {
    super();
  }

  @CreateRequestContext()
  async run(): Promise<void> {
    const expired = await this.handler.handle(new Date());
    this.logger.log(`Done: ${expired} hold(s) expired`);
  }
}
