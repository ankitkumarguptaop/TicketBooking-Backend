import { Module, OnModuleInit } from '@nestjs/common';
import { MessageDestinationModule } from 'modules/shared/infrastructure/message-bus/message-destination.module';
import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';
import { registerBookingManagementMessageDestination } from './booking-management.message-destination';

@Module({
  imports: [MessageDestinationModule],
})
export class BookingManagementMessageDestinationModule implements OnModuleInit {
  constructor(
    private readonly messageDestinationRegistry: MessageDestinationRegistry,
  ) {}

  onModuleInit() {
    registerBookingManagementMessageDestination(
      this.messageDestinationRegistry,
    );
  }
}
