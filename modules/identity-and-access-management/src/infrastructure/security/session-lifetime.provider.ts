import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SessionLifetime } from '../../domain/auth-session/value-objects/session-lifetime';

export const SESSION_LIFETIME = Symbol('SESSION_LIFETIME');

/** 7 days idle, 30 days absolute unless the environment says otherwise. */
export const SessionLifetimeProvider: Provider = {
  provide: SESSION_LIFETIME,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) =>
    SessionLifetime.of({
      idle_ttl_seconds: Number(
        configService.get('REFRESH_TOKEN_IDLE_TTL_SECONDS', 7 * 24 * 3600),
      ),
      absolute_ttl_seconds: Number(
        configService.get('SESSION_ABSOLUTE_TTL_SECONDS', 30 * 24 * 3600),
      ),
    }),
};
