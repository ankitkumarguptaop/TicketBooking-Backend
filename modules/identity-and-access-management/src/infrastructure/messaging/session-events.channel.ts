import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { Observable } from 'rxjs';
import { REDIS_CLIENT } from 'modules/shared/infrastructure/redis/redis.module';

const CHANNEL = 'identity:session-revoked';

export interface SessionRevokedNotice {
  session_uuid: string;
  user_uuid: string;
  reason: string;
}

/**
 * Redis pub/sub between the consumer process (which handles
 * ticket-booking.session_revoked from RabbitMQ) and every API instance
 * holding an open GET /auth/sessions/events stream.
 */
@Injectable()
export class SessionEventsChannel implements OnModuleDestroy {
  private subscriber: Redis | null = null;

  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async publish(notice: SessionRevokedNotice): Promise<void> {
    await this.redis.publish(CHANNEL, JSON.stringify(notice));
  }

  /** Every revocation notice, from any instance. One Redis subscriber per process. */
  revocations(): Observable<SessionRevokedNotice> {
    return new Observable<SessionRevokedNotice>((observer) => {
      const subscriber = this.subscriberConnection();
      const onMessage = (channel: string, raw: string) => {
        if (channel !== CHANNEL) return;
        try {
          observer.next(JSON.parse(raw) as SessionRevokedNotice);
        } catch {
          // ignore malformed notices
        }
      };
      subscriber.on('message', onMessage);
      return () => subscriber.off('message', onMessage);
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.subscriber?.quit();
  }

  private subscriberConnection(): Redis {
    if (!this.subscriber) {
      this.subscriber = this.redis.duplicate();
      void this.subscriber.subscribe(CHANNEL);
    }
    return this.subscriber;
  }
}
