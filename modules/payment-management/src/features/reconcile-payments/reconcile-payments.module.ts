import { Module } from '@nestjs/common';
import { ReconcilePayments } from './reconcile-payments.command';
import { ReconcilePaymentsHandler } from './reconcile-payments.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayModule } from '../../infrastructure/gateway/payment-gateway.module';
import { PaymentManagementMessageDestinationModule } from '../../infrastructure/message-bus/payment-management.message-destination.module';
import { CancelPaymentModule } from '../cancel-payment/cancel-payment.module';
import { ProcessRefundModule } from '../process-refund/process-refund.module';
import { CliRuntimeModule } from 'modules/shared/infrastructure/cli-commands/cli-runtime.module';

/** The CLI entry (`reconcile:payments`): its own Nest context. */
@Module({
  imports: [
    CliRuntimeModule,
    PaymentManagementMessageDestinationModule,
    PaymentGatewayModule,
    CancelPaymentModule,
    ProcessRefundModule,
  ],
  providers: [
    ReconcilePayments,
    ReconcilePaymentsHandler,
    PaymentRepository,
    PaymentManagementOutboxMessageRepository,
  ],
})
export class ReconcilePaymentsModule {}
