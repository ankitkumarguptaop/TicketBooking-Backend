import { Injectable } from '@nestjs/common';
import { RabbitmqConfigurerService } from '../config/rabbitmq-configurer.service';
import { RabbitmqConnectionService } from '../config/rabbitmq-connection.service';
import { ConfigType, RabbitMQPublishMessage } from '../rabbitmq.interface';
import { OutboxMessageRepository } from 'modules/shared/infrastructure/repository/outbox-message/outbox-message.repository';
import { OutboxMessage } from 'modules/shared/domain/outbox-message/outbox-message.entity';

@Injectable()
export class ProducerService {
  private readonly connection: RabbitmqConnectionService;

  constructor(
    private readonly rabbitmqConfigurerService: RabbitmqConfigurerService,
    private readonly rabbitmqConnectionService: RabbitmqConnectionService,
    private readonly outboxMessageRepository: OutboxMessageRepository,
  ) {
    this.connection = this.rabbitmqConnectionService;
  }

  private get config(): ConfigType {
    return this.connection.getConnectionConfiguration();
  }

  async publishMessages(messages: OutboxMessage[]) {
    await this.connect();

    for (const message of messages) {
      await this.publisher(message);
    }

    await this.close();
  }

  private async connect() {
    await this.connection.connect();
    await this.rabbitmqConfigurerService.publisherTopologyConfigurer();
  }

  private async close() {
    await this.connection.closeChannel();
  }

  private async publisher(outboxMessage: OutboxMessage) {
    try {
      const message = outboxMessage.getBody();
      const properties = outboxMessage.getProperties();
      const destination = outboxMessage.getDestination();
      const messageToPublish: RabbitMQPublishMessage = {
        exchange: destination.exchange || this.config.primaryQueueExchange!,
        bindingKey: destination.routingKey,
        content: JSON.stringify(message),
        properties: { ...properties, persistent: true },
      };

      const isPublished = await this.connection.publish(messageToPublish);
      if (!isPublished) throw new Error('Message could not be published.');

      outboxMessage.markAsSent();

      await this.outboxMessageRepository.save(outboxMessage);
    } catch (error) {
      console.log(
        `Error while publishing message ${outboxMessage.type} with id ${outboxMessage.message_id}`,
        error,
      );
    }
  }
}
