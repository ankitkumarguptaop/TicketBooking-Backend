import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { json, urlencoded } from 'express';
import type { Request } from 'express';
import cookieParser from 'cookie-parser';
import Redis from 'ioredis';
import { AppModule } from './app.module';
import { REDIS_CLIENT } from './shared/infrastructure/redis/redis.module';
import { AllExceptionsFilter } from './shared/infrastructure/http/exceptions/all-exception-filter';
import { DtoValidation } from './shared/infrastructure/http/exceptions/exceptions';
import { RedisIoAdapter } from './shared/infrastructure/websocket/redis-io.adapter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('APP_PORT');

  const { httpAdapter } = app.get(HttpAdapterHost);

  // Auth cookies are sent cross-origin, so CORS must name every frontend
  // (customer site and admin panel): FRONTEND_URL is a comma-separated list.
  const frontendUrls = configService
    .get<string>('FRONTEND_URL', 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim())
    .filter(Boolean);
  app.enableCors({ origin: frontendUrls, credentials: true });
  app.use(cookieParser());
  app.use(
    json({
      limit: '1mb',
      // Webhook signatures cover the exact bytes sent: keep them for that path.
      verify: (req: RawBodyRequest<Request>, _res, buf: Buffer) => {
        if (req.url?.startsWith('/payments/webhooks/')) req.rawBody = buf;
      },
    }),
  );
  app.use(urlencoded({ extended: true, limit: '1mb' }));

  // Socket.IO across instances: rooms are shared through Redis.
  const redisIoAdapter = new RedisIoAdapter(app, frontendUrls);
  redisIoAdapter.connectToRedis(app.get<Redis>(REDIS_CLIENT));
  app.useWebSocketAdapter(redisIoAdapter);

  app.useGlobalFilters(new AllExceptionsFilter(httpAdapter));
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        return new DtoValidation(errors);
      },
    }),
  );

  app.enableShutdownHooks();
  await app.listen(port ?? 3000);
}
bootstrap();
