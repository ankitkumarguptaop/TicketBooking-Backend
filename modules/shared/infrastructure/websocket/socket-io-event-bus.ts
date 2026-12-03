import { Injectable, Logger } from '@nestjs/common';
import { SocketIoGateway } from './socket-io.gateway';
import { SocketEvent } from '../../domain/common/socket-event';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class SocketIoEventBus {
  private readonly logger = new Logger(SocketIoEventBus.name);

  constructor(
    private readonly gateway: SocketIoGateway,
    private readonly em: EntityManager,
  ) {}

  async publish(event: SocketEvent): Promise<void> {
    try {
      const eventName = event.event;
      const payload = await event.getBody();
      const resolvedRooms = await event.getRooms(this.em);
      const rooms = Array.isArray(resolvedRooms)
        ? resolvedRooms
        : [resolvedRooms];

      this.gateway.emitToRooms(rooms, eventName, payload);
    } catch (error) {
      this.logger.error(
        `Error publishing socket event ${event.constructor.name}:`,
        error,
      );
    }
  }

  async publishAll(events: SocketEvent[]): Promise<void> {
    for (const event of events) {
      await this.publish(event);
    }
  }
}
