import { Injectable } from '@nestjs/common';
import { RabbitmqConnectionService } from './rabbitmq-connection.service';
import { ConfigType } from '../rabbitmq.interface';

@Injectable()
export class RabbitmqConfigurerService {
  private readonly connection: RabbitmqConnectionService;

  constructor(
    private readonly rabbitmqConnectionService: RabbitmqConnectionService,
  ) {
    this.connection = this.rabbitmqConnectionService;
  }

  private get config(): ConfigType {
    return this.connection.getConnectionConfiguration();
  }

  async publisherTopologyConfigurer() {
    await this.connection.exchange(
      this.config.primaryQueueExchange!,
      this.config.primaryQueueExchangeType!,
    );
  }

  async consumerTopologyConfigurer() {
    await this.connection.exchange(
      this.config.retryQueueExchange!,
      this.config.retryQueueExchangeType!,
    );
    await this.connection.exchange(
      this.config.primaryQueueExchange!,
      this.config.primaryQueueExchangeType!,
    );

    await this.connection.queue(
      this.config.primaryQueueExchange!,
      this.config.primaryQueue!,
      { durable: true },
      this.config.primaryQueueBindingKey!,
    );
    await this.connection.bindQueue(
      this.config.primaryQueue!,
      this.config.retryQueueExchange!,
      this.config.primaryQueueRetryBindingKey!,
    );

    await this.connection.queue(
      this.config.retryQueueExchange!,
      this.config.retryQueue!,
      {
        durable: true,
        deadLetterExchange: this.config.retryQueueExchange,
        deadLetterRoutingKey: this.config.primaryQueueRetryBindingKey,
        messageTtl: this.config.retryQueueMessageTtl,
      },
      this.config.retryQueueBindingKey,
    );
  }
}
