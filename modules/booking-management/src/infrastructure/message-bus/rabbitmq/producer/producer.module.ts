import { Module } from '@nestjs/common';
import { ProducerModule } from 'modules/shared/infrastructure/message-bus/rabbitmq/producer/producer.module';
import { BookingManagementRabbitMqConfig } from '../config/booking-management-rabbitmq.config';
import { BookingManagementMessageDestinationModule } from '../../booking-management.message-destination.module';

@Module({
  imports: [
    ProducerModule.forRoot(BookingManagementRabbitMqConfig),
    BookingManagementMessageDestinationModule,
  ],
})
export class BookingManagementProducerModule {}
