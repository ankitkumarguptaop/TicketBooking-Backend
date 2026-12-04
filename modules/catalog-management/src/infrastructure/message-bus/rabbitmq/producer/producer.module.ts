import { Module } from '@nestjs/common';
import { ProducerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { CatalogManagementRabbitMqConfig } from '../config/catalog-management-rabbitmq.config';
import { CatalogManagementMessageDestinationModule } from '../../catalog-management.message-destination.module';

@Module({
  imports: [
    ProducerModule.forRoot(CatalogManagementRabbitMqConfig),
    CatalogManagementMessageDestinationModule,
  ],
})
export class CatalogManagementProducerModule {}
