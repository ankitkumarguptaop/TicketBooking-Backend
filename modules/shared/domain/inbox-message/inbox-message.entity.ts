import { Entity, Index, PrimaryKey, Property } from '@mikro-orm/core';

@Entity({
  tableName: 'inbox_message',
})
@Index({
  properties: ['message_id', 'handler_name'],
  options: {
    unique: true,
  },
})
export class InboxMessage {
  @PrimaryKey()
  id: number;

  @Property({ type: 'uuid' })
  message_id: string;

  @Property({ type: 'string' })
  handler_name: string;

  @Property({ type: 'timestamp', onCreate: () => new Date() })
  handled_at: Date = new Date();

  @Property({ type: 'timestamp', onUpdate: () => new Date() })
  updated_at: Date = new Date();
}
