import { EntityManager, EntityRepository } from '@mikro-orm/core';
import { Injectable } from '@nestjs/common';
import { InboxMessage } from 'modules/shared/domain/inbox-message/inbox-message.entity';
import { InboxMessagePayload } from './inbox-message.interface';

@Injectable()
export class InboxMessageRepository extends EntityRepository<InboxMessage> {
  protected readonly schema: string = 'public';

  constructor(em: EntityManager) {
    super(em, InboxMessage);
  }

  async storeInboxMessage(
    payload: InboxMessagePayload,
    schema?: string,
  ): Promise<InboxMessage> {
    const entity = this.em.create(InboxMessage, payload as any, {
      schema: schema ?? this.schema,
    });
    await this.em.persist(entity).flush();
    return entity;
  }

  async getInboxMessageById(
    message_id: string,
    handler_name: string,
    schema?: string,
  ): Promise<InboxMessage | null> {
    return await this.findOne(
      { message_id, handler_name },
      { schema: schema ?? this.schema },
    );
  }
}
