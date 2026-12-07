import { IdentityAndAccessManagementProducerModule } from 'modules/identity-and-access-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { IdentityAndAccessManagementConsumerModule } from 'modules/identity-and-access-management/src/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { CatalogManagementProducerModule } from 'modules/catalog-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { BookingManagementProducerModule } from 'modules/booking-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { BookingManagementConsumerModule } from 'modules/booking-management/src/infrastructure/message-bus/rabbitmq/consumer/consumer.module';
import { PaymentManagementProducerModule } from 'modules/payment-management/src/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { PaymentManagementConsumerModule } from 'modules/payment-management/src/infrastructure/message-bus/rabbitmq/consumer/consumer.module';

export const CONSUMER_MODULE_MAP: Record<string, any> = {
  'identity-and-access-management': IdentityAndAccessManagementConsumerModule,
  'booking-management': BookingManagementConsumerModule,
  'payment-management': PaymentManagementConsumerModule,
};

export const PRODUCER_MODULE_MAP: Record<string, any> = {
  'identity-and-access-management': IdentityAndAccessManagementProducerModule,
  'catalog-management': CatalogManagementProducerModule,
  'booking-management': BookingManagementProducerModule,
  'payment-management': PaymentManagementProducerModule,
};
