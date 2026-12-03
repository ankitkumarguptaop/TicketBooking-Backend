import { Global, Module } from '@nestjs/common';
import { MessageDestinationRegistry } from 'modules/shared/infrastructure/message-bus/message-destination-registry';

@Global()
@Module({
  providers: [MessageDestinationRegistry],
  exports: [MessageDestinationRegistry],
})
export class MessageDestinationModule {}
