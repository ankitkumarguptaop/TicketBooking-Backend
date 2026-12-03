import { Controller, MessageEvent, Sse, UseGuards } from '@nestjs/common';
import {
  filter,
  interval,
  map,
  merge,
  Observable,
  take,
  takeUntil,
} from 'rxjs';
import { SessionEventsChannel } from '../../infrastructure/messaging/session-events.channel';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

/** Proxies and load balancers drop idle connections; a ping keeps it open. */
const HEARTBEAT_MS = 25_000;

/**
 * Server-sent events for the signed-in tab: "session-revoked" the moment
 * this session ends anywhere (logout elsewhere, password reset, admin role
 * revoked), so the tab can sign out instead of waiting for a 401.
 * The notice arrives through outbox -> RabbitMQ -> identity consumer ->
 * Redis pub/sub (SessionEventsChannel).
 */
@Controller('auth')
export class StreamSessionEventsController {
  constructor(private readonly sessionEventsChannel: SessionEventsChannel) {}

  @Sse('sessions/events')
  @UseGuards(AuthenticationGuard)
  public handle(
    @CurrentUser('session_uuid') session_uuid: string,
  ): Observable<MessageEvent> {
    const revoked$ = this.sessionEventsChannel.revocations().pipe(
      filter((notice) => notice.session_uuid === session_uuid),
      take(1),
      map((notice): MessageEvent => ({
        type: 'session-revoked',
        data: { reason: notice.reason },
      })),
    );

    const heartbeat$ = interval(HEARTBEAT_MS).pipe(
      map((): MessageEvent => ({ type: 'ping', data: '' })),
      takeUntil(revoked$),
    );

    return merge(revoked$, heartbeat$);
  }
}
