import { Injectable } from '@nestjs/common';
import { CreateRequestContext, QueryOrder } from '@mikro-orm/core';
import { ProducerService } from './rabbitmq/producer/producer.service';
import { OutboxMessageRepository } from '../repository/outbox-message/outbox-message.repository';
import { OutBoxStatus } from '../../domain/outbox-message/enums/outbox-status.enum';

@Injectable()
export class OutboxMessageRelay {
  constructor(
    private readonly producerService: ProducerService,
    private readonly repository: OutboxMessageRepository,
  ) {}

  @CreateRequestContext<OutboxMessageRelay>((ctx) => ctx.repository)
  async dispatchMessages(schema: string, limit: number) {
    try {
      const [messages] = await this.repository.findAndCount(
        { status: OutBoxStatus.PENDING },
        { limit, schema, orderBy: { id: QueryOrder.ASC } },
      );
      if (!messages.length) {
        console.log('INFO: No messages pending to dispatch.');
        return;
      }

      await this.producerService.publishMessages(messages);
      console.log(`INFO: Published ${messages.length} messages.`);
    } catch (error) {
      console.log('Error in publishing messages ', error);
    }
  }
}
