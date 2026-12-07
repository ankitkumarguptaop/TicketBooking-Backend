import { SeedSuperAdminModule } from 'modules/identity-and-access-management/src/features/seed-super-admin/seed-super-admin.module';
import { PurgeExpiredSessionsModule } from 'modules/identity-and-access-management/src/features/purge-expired-sessions/purge-expired-sessions.module';
import { ExpireBookingHoldsModule } from 'modules/booking-management/src/features/expire-booking-holds/expire-booking-holds.module';
import { ReconcilePaymentsModule } from 'modules/payment-management/src/features/reconcile-payments/reconcile-payments.module';

export const COMMAND_MAP: Record<string, any> = {
  'seed:super-admin': SeedSuperAdminModule,
  'purge:expired-sessions': PurgeExpiredSessionsModule,
  'expire:booking-holds': ExpireBookingHoldsModule,
  'reconcile:payments': ReconcilePaymentsModule,
};
