import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppHandler } from './app.handler';
import { RedisModule } from 'modules/shared/infrastructure/redis/redis.module';
import { WebsocketModule } from 'modules/shared/infrastructure/websocket/websocket.module';
import { AuthenticationModule } from 'modules/shared/infrastructure/authentication/authentication.module';
import { AuthenticationMiddleware } from 'modules/shared/infrastructure/http/middlewares/authentication.middleware';
import { ShowCatalogModule } from 'modules/shared/infrastructure/show-catalog/show-catalog.module';
import { IdentityAndAccessManagementModule } from './identity-and-access-management/src/identity-and-access-management.module';
import { SecurityModule } from './identity-and-access-management/src/infrastructure/security/security.module';
import { JwtAccessTokenAuthenticator } from './identity-and-access-management/src/infrastructure/security/jwt-access-token-authenticator';
import { CatalogManagementModule } from './catalog-management/src/catalog-management.module';
import { ShowCatalogIntegrationModule } from './catalog-management/src/infrastructure/integration/show-catalog-integration.module';
import { MikroOrmShowCatalog } from './catalog-management/src/infrastructure/integration/mikro-orm-show-catalog';
import { BookingManagementModule } from './booking-management/src/booking-management.module';
import { PayableBookingModule } from 'modules/shared/infrastructure/payable-booking/payable-booking.module';
import { PayableBookingsIntegrationModule } from './booking-management/src/infrastructure/integration/payable-bookings-integration.module';
import { MikroOrmPayableBookings } from './booking-management/src/infrastructure/integration/mikro-orm-payable-bookings';
import { PaymentManagementModule } from './payment-management/src/payment-management.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MikroOrmModule.forRoot(),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    RedisModule,
    WebsocketModule,
    AuthenticationModule.forRoot({
      imports: [SecurityModule],
      authenticator: JwtAccessTokenAuthenticator,
    }),
    ShowCatalogModule.forRoot({
      imports: [ShowCatalogIntegrationModule],
      adapter: MikroOrmShowCatalog,
    }),
    PayableBookingModule.forRoot({
      imports: [PayableBookingsIntegrationModule],
      adapter: MikroOrmPayableBookings,
    }),
    IdentityAndAccessManagementModule,
    CatalogManagementModule,
    BookingManagementModule,
    PaymentManagementModule,
  ],
  controllers: [AppController],
  providers: [AppHandler],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthenticationMiddleware).forRoutes('*');
  }
}
