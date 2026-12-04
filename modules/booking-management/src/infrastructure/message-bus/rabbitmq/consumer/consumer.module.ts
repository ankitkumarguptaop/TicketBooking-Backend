import { Module } from '@nestjs/common';
import { ConsumerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { BookingManagementRabbitMqConfig } from '../config/booking-management-rabbitmq.config';
import { BookingManagementSignatureTypesService } from '../../../processors/signature.types.service';
import { BookingManagementMessageDestinationModule } from '../../booking-management.message-destination.module';
import { RedisModule } from 'modules/shared/infrastructure/redis/redis.module';

@Module({
  imports: [
    RedisModule,
    BookingManagementMessageDestinationModule,
    ConsumerModule.forSignatureTypes(
      BookingManagementSignatureTypesService,
      BookingManagementRabbitMqConfig,
    ),
  ],
})
export class BookingManagementConsumerModule {}
