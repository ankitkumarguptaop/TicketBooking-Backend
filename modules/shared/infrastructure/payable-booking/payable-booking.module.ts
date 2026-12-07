import {
  DynamicModule,
  Global,
  InjectionToken,
  Module,
  ModuleMetadata,
} from '@nestjs/common';
import { PAYABLE_BOOKINGS } from './payable-booking.port';

/** Binds the PayableBookings port to booking-management's adapter (wired in app.module.ts). */
@Global()
@Module({})
export class PayableBookingModule {
  static forRoot(options: {
    imports: ModuleMetadata['imports'];
    adapter: InjectionToken;
  }): DynamicModule {
    return {
      module: PayableBookingModule,
      imports: options.imports ?? [],
      providers: [{ provide: PAYABLE_BOOKINGS, useExisting: options.adapter }],
      exports: [PAYABLE_BOOKINGS],
    };
  }
}
