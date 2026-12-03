import { Module } from '@nestjs/common';
import { ProducerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { IdentityAndAccessManagementRabbitMqConfig } from '../config/identity-and-access-management-rabbitmq.config';
import { IdentityAndAccessManagementMessageDestinationModule } from '../../identity-and-access-management.message-destination.module';

@Module({
  imports: [
    ProducerModule.forRoot(IdentityAndAccessManagementRabbitMqConfig),
    IdentityAndAccessManagementMessageDestinationModule,
  ],
})
export class IdentityAndAccessManagementProducerModule {}
