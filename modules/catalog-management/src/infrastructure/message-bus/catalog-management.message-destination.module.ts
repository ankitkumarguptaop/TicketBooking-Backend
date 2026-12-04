import { Module, OnModuleInit } from '@nestjs/common';
import { MessageDestinationModule } from 'modules/shared/infrastructure/message-bus/message-destination.module';
import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';
import { registerCatalogManagementMessageDestination } from './catalog-management.message-destination';

@Module({
  imports: [MessageDestinationModule],
})
export class CatalogManagementMessageDestinationModule implements OnModuleInit {
  constructor(
    private readonly messageDestinationRegistry: MessageDestinationRegistry,
  ) {}

  onModuleInit() {
    registerCatalogManagementMessageDestination(
      this.messageDestinationRegistry,
    );
  }
}
