import { Global, Module } from '@nestjs/common';
import { SocketIoGateway } from './socket-io.gateway';
import { SocketIoEventBus } from './socket-io-event-bus';

@Global()
@Module({
  providers: [SocketIoGateway, SocketIoEventBus],
  exports: [SocketIoGateway, SocketIoEventBus],
})
export class WebsocketModule {}
