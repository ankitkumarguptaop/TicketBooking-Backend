import { IdentityAndAccessManagementProducerModule } from 'modules/identity-and-access-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { IdentityAndAccessManagementConsumerModule } from 'modules/identity-and-access-management/src/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { BookingManagementProducerModule } from 'modules/booking-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';

export const CONSUMER_MODULE_MAP: Record<string, any> = {
  'identity-and-access-management': IdentityAndAccessManagementConsumerModule,
};

export const PRODUCER_MODULE_MAP: Record<string, any> = {
  'identity-and-access-management': IdentityAndAccessManagementProducerModule,
  'booking-management': BookingManagementProducerModule,
};
