import { Module } from '@nestjs/common';
import { ExpireBookingHolds } from './expire-booking-holds.command';
import { ExpireBookingHoldsHandler } from './expire-booking-holds.handler';
import { BookingRepository } from '../../infrastructure/repositories/booking.repository';
import { ShowSeatRepository } from '../../infrastructure/repositories/show-seat.repository';
import { BookingManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { CliRuntimeModule } from 'modules/shared/infrastructure/cli-commands/cli-runtime.module';
import { BookingManagementMessageDestinationModule } from '../../infrastructure/message-bus/booking-management.message-destination.module';
import { SocketIoEventBus } from 'modules/shared/infrastructure/websocket/socket-io-event-bus';
import { SocketIoGateway } from 'modules/shared/infrastructure/websocket/socket-io.gateway';
import { ACCESS_TOKEN_AUTHENTICATOR } from 'modules/shared/domain/authentication/access-token-authenticator';

/**
 * The CLI entry (`expire:booking-holds`): its own Nest context, no HTTP or
 * Socket.IO server, so "seats-changed" pushes are skipped (logged); seat
 * maps catch up on their next GET. The in-app sweep does push.
 */
@Module({
  imports: [CliRuntimeModule, BookingManagementMessageDestinationModule],
  providers: [
    ExpireBookingHolds,
    ExpireBookingHoldsHandler,
    BookingRepository,
    ShowSeatRepository,
    BookingManagementOutboxMessageRepository,
    SocketIoEventBus,
    SocketIoGateway,
    {
      provide: ACCESS_TOKEN_AUTHENTICATOR,
      useValue: { authenticate: () => Promise.resolve(null) },
    },
  ],
})
export class ExpireBookingHoldsModule {}
