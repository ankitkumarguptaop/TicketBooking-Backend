import { Entity, PrimaryKey, Property } from '@mikro-orm/core';
import { OutBoxStatus } from './enums/outbox-status.enum';
import { OutBoxStatusMapper } from './enums-mapper/outbox-status.mapper';

@Entity({
  tableName: 'outbox_message',
  schema: '*',
})
export class OutboxMessage {
  @PrimaryKey()
  id: number;

  @Property({ type: 'uuid', unique: true })
  message_id: string;

  @Property({ type: 'string', length: 255 })
  exchange: string;

  @Property({ type: 'string', length: 255 })
  routing_key: string;

  @Property({ type: 'string', length: 255 })
  type: string;

  @Property({ type: 'json' })
  headers: any;

  @Property({ type: 'json' })
  properties: any;

  @Property({ type: 'json' })
  body: any;

  @Property({
    type: OutBoxStatusMapper,
    nullable: false,
    default: OutBoxStatus.PENDING,
  })
  status: OutBoxStatus;

  @Property({ type: 'timestamp', nullable: true })
  sent_at: Date;

  @Property({ type: 'timestamp', onCreate: () => new Date() })
  created_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();

  public markAsSent(): void {
    if (this.status === OutBoxStatus.SENT) {
      throw new Error('Message is already marked as sent.');
    }

    this.status = OutBoxStatus.SENT;
    this.sent_at = new Date();
  }

  getProperties(): any {
    return {
      ...this.properties,
      headers: this.headers,
    };
  }

  getBody(): any {
    return this.body;
  }

  getDestination() {
    return {
      exchange: this.exchange,
      routingKey: this.routing_key,
    };
  }
}
