import { Module } from '@nestjs/common';
import { ProducerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { PaymentManagementRabbitMqConfig } from '../config/payment-management-rabbitmq.config';
import { PaymentManagementMessageDestinationModule } from '../../payment-management.message-destination.module';

@Module({
  imports: [
    ProducerModule.forRoot(PaymentManagementRabbitMqConfig),
    PaymentManagementMessageDestinationModule,
  ],
})
export class PaymentManagementProducerModule {}
