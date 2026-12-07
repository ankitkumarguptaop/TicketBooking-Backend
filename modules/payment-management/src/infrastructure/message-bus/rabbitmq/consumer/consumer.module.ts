import { Module } from '@nestjs/common';
import { ConsumerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { PaymentManagementRabbitMqConfig } from '../config/payment-management-rabbitmq.config';
import { PaymentManagementSignatureTypesService } from '../../../processors/signature.types.service';
import { PaymentManagementMessageDestinationModule } from '../../payment-management.message-destination.module';
import { RedisModule } from 'modules/shared/infrastructure/redis/redis.module';

@Module({
  imports: [
    RedisModule,
    PaymentManagementMessageDestinationModule,
    ConsumerModule.forSignatureTypes(
      PaymentManagementSignatureTypesService,
      PaymentManagementRabbitMqConfig,
    ),
  ],
})
export class PaymentManagementConsumerModule {}
