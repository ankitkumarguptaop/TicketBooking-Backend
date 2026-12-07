import { Module, OnModuleInit } from '@nestjs/common';
import { MessageDestinationModule } from 'modules/shared/infrastructure/message-bus/message-destination.module';
import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';
import { registerPaymentManagementMessageDestination } from './payment-management.message-destination';

@Module({
  imports: [MessageDestinationModule],
})
export class PaymentManagementMessageDestinationModule implements OnModuleInit {
  constructor(
    private readonly messageDestinationRegistry: MessageDestinationRegistry,
  ) {}

  onModuleInit() {
    registerPaymentManagementMessageDestination(
      this.messageDestinationRegistry,
    );
  }
}
