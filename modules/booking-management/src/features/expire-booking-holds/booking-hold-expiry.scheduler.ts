import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CreateRequestContext, MikroORM } from '@mikro-orm/core';
import { ExpireBookingHoldsHandler } from './expire-booking-holds.handler';

/**
 * Runs the sweep inside the API every BOOKING_HOLD_SWEEP_SECONDS (default
 * 60; 0 turns it off, e.g. when a cron runs `expire:booking-holds`).
 * Phase 3 replaces it with a RabbitMQ delayed message per hold.
 */
@Injectable()
export class BookingHoldExpiryScheduler
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(BookingHoldExpiryScheduler.name);
  private readonly interval_ms: number;
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    private readonly orm: MikroORM,
    private readonly handler: ExpireBookingHoldsHandler,
    configService: ConfigService,
  ) {
    this.interval_ms =
      Number(configService.get('BOOKING_HOLD_SWEEP_SECONDS', 60)) * 1000;
  }

  onApplicationBootstrap(): void {
    if (this.interval_ms <= 0) return;
    this.timer = setInterval(() => void this.run(), this.interval_ms);
    this.timer.unref();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private async run(): Promise<void> {
    if (this.running) return; // previous pass still going
    this.running = true;
    try {
      await this.sweep();
    } catch (error) {
      this.logger.error('Hold expiry run failed', error);
    } finally {
      this.running = false;
    }
  }

  @CreateRequestContext()
  private async sweep(): Promise<void> {
    await this.handler.handle(new Date());
  }
}
