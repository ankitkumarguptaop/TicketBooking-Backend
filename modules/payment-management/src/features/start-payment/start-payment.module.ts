import { Module } from '@nestjs/common';
import { StartPaymentController } from './start-payment.controller';
import { StartPaymentHandler } from './start-payment.handler';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentGatewayModule } from '../../infrastructure/gateway/payment-gateway.module';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';

@Module({
  imports: [PaymentGatewayModule],
  controllers: [StartPaymentController],
  providers: [
    StartPaymentHandler,
    PaymentRepository,
    PaymentManagementOutboxMessageRepository,
    ResourceManager,
  ],
})
export class StartPaymentModule {}
