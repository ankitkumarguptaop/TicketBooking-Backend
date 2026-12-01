import {
  Global,
  Inject,
  Logger,
  Module,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/** Inject with `@Inject(REDIS_CLIENT) redis: Redis`. */
export const REDIS_CLIENT = Symbol('REDIS_CLIENT');

/**
 * One shared ioredis connection for the whole app (OTPs now; seat holds,
 * cache and rate limiting later). Each context namespaces its own keys
 * (`identity:…`, `booking:…`), the Redis equivalent of schema-per-context.
 *
 * Timeouts and backoff (CLAUDE.md: every network call has both):
 *  - connectTimeout: give up on one connect attempt after 5 s
 *  - commandTimeout: a single command fails after 2 s instead of hanging a request
 *  - retryStrategy: reconnect with exponential backoff, capped at 5 s
 *  - maxRetriesPerRequest: a command waiting for a reconnect fails after 3 tries
 */
@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis => {
        const logger = new Logger('Redis');
        const client = new Redis(
          config.get<string>('REDIS_URL', 'redis://localhost:6379'),
          {
            connectTimeout: 5_000,
            commandTimeout: 2_000,
            maxRetriesPerRequest: 3,
            retryStrategy: (times) => Math.min(100 * 2 ** times, 5_000),
          },
        );
        client.on('error', (err) => logger.error(err.message));
        return client;
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async onApplicationShutdown(): Promise<void> {
    await this.redis.quit();
  }
}
