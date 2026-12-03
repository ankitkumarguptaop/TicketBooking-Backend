import { Module } from '@nestjs/common';
import { ConsumerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { IdentityAndAccessManagementRabbitMqConfig } from '../config/identity-and-access-management-rabbitmq.config';
import { IdentityAndAccessManagementSignatureTypesService } from '../../../processors/signature.types.service';
import { IdentityAndAccessManagementMessageDestinationModule } from '../../identity-and-access-management.message-destination.module';
import { RedisModule } from 'modules/shared/infrastructure/redis/redis.module';

@Module({
  imports: [
    RedisModule,
    IdentityAndAccessManagementMessageDestinationModule,
    ConsumerModule.forSignatureTypes(
      IdentityAndAccessManagementSignatureTypesService,
      IdentityAndAccessManagementRabbitMqConfig,
    ),
  ],
})
export class IdentityAndAccessManagementConsumerModule {}
