import { Module, OnModuleInit } from '@nestjs/common';
import { MessageDestinationModule } from 'modules/shared/infrastructure/message-bus/message-destination.module';
import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';
import { registerIdentityAndAccessManagementMessageDestination } from './identity-and-access-management.message-destination';

@Module({
  imports: [MessageDestinationModule],
})
export class IdentityAndAccessManagementMessageDestinationModule implements OnModuleInit {
  constructor(
    private readonly messageDestinationRegistry: MessageDestinationRegistry,
  ) {}

  onModuleInit() {
    registerIdentityAndAccessManagementMessageDestination(
      this.messageDestinationRegistry,
    );
  }
}
