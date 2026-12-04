import { INestApplicationContext, Logger } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import Redis from 'ioredis';
import { Server } from 'socket.io';

type CreateOptions = Parameters<IoAdapter['create']>[1];

/** Socket.IO over Redis pub/sub, so an emit on one instance reaches every instance. */
export class RedisIoAdapter extends IoAdapter {
  private readonly redisLogger = new Logger(RedisIoAdapter.name);
  private adapterConstructor: ReturnType<typeof createAdapter> | null = null;
  private connections: Redis[] = [];

  constructor(
    app: INestApplicationContext,
    private readonly corsOrigin: string[],
  ) {
    super(app);
  }

  connectToRedis(redis: Redis): void {
    const pub = redis.duplicate();
    const sub = redis.duplicate();
    for (const client of [pub, sub]) {
      client.on('error', (err) => this.redisLogger.error(err.message));
    }
    this.connections = [pub, sub];
    this.adapterConstructor = createAdapter(pub, sub);
  }

  createIOServer(port: number, options?: CreateOptions): Server {
    const server = super.createIOServer(port, {
      ...options,
      cors: { origin: this.corsOrigin, credentials: true },
    }) as Server;
    if (this.adapterConstructor) server.adapter(this.adapterConstructor);
    return server;
  }

  async dispose(): Promise<void> {
    await Promise.allSettled(this.connections.map((client) => client.quit()));
  }
}
