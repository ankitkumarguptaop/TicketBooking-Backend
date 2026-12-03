import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IRabbitMqConfig } from 'modules/shared/infrastructure/message-bus/rabbitmq/config/rabbitmq-config.interface';

@Injectable()
export class IdentityAndAccessManagementRabbitMqConfig implements IRabbitMqConfig {
  constructor(
    private configService: ConfigService<Record<string, unknown>, true>,
  ) {}

  get appName(): string {
    return this.configService.get<string>('APP_NAME');
  }

  get primaryQueue(): string {
    return this.configService.get<string>(
      'RABBITMQ_IDENTITY_AND_ACCESS_MANAGEMENT_EVENTS_QUEUE',
    );
  }

  get primaryQueueBindingKey(): string {
    return this.configService.get<string>(
      'RABBITMQ_IDENTITY_AND_ACCESS_MANAGEMENT_EVENTS_QUEUE_BINDING_KEY',
    );
  }

  get primaryQueueExchange(): string {
    return this.configService.get<string>('RABBITMQ_TOPIC_EXCHANGE');
  }

  get primaryQueueExchangeType(): string {
    return this.configService.get<string>('RABBITMQ_TOPIC_EXCHANGE_TYPE');
  }

  get primaryQueueRetryBindingKey(): string {
    return this.configService.get<string>(
      'RABBITMQ_IDENTITY_AND_ACCESS_MANAGEMENT_EVENTS_QUEUE_RETRY_BINDING_KEY',
    );
  }

  get retryQueue(): string {
    return this.configService.get<string>(
      'RABBITMQ_IDENTITY_AND_ACCESS_MANAGEMENT_EVENTS_RETRY_QUEUE',
    );
  }

  get retryQueueBindingKey(): string {
    return this.configService.get<string>(
      'RABBITMQ_IDENTITY_AND_ACCESS_MANAGEMENT_EVENTS_RETRY_QUEUE_BINDING_KEY',
    );
  }

  get retryQueueExchange(): string {
    return this.configService.get<string>('RABBITMQ_DIRECT_EXCHANGE');
  }

  get retryQueueExchangeType(): string {
    return this.configService.get<string>('RABBITMQ_DIRECT_EXCHANGE_TYPE');
  }

  get errorQueueRoutingKey(): string {
    return this.configService.get<string>('RABBITMQ_ERROR_QUEUE_ROUTING_KEY');
  }

  get errorQueueExchange(): string {
    return this.configService.get<string>('RABBITMQ_DIRECT_EXCHANGE');
  }

  get errorQueueExchangeType(): string {
    return this.configService.get<string>('RABBITMQ_DIRECT_EXCHANGE_TYPE');
  }

  get delayedRetriesNumber(): number {
    return parseInt(this.configService.get<string>('RABBITMQ_DELAYED_RETRIES'));
  }

  get immediateRetriesNumber(): number {
    return parseInt(
      this.configService.get<string>('RABBITMQ_IMMEDIATE_RETRIES'),
    );
  }

  get retryQueueMessageTtl(): number {
    return parseInt(
      this.configService.get<string>('RABBITMQ_RETRY_QUEUE_MESSAGE_TTL'),
    );
  }

  get consumeMessageLimit(): number {
    return parseInt(
      this.configService.get<string>('RABBITMQ_CONSUME_MESSAGE_LIMIT'),
    );
  }

  get dispatchMessageLimit(): number {
    return parseInt(
      this.configService.get<string>('RABBITMQ_DISPATCH_MESSAGE_LIMIT'),
    );
  }
}
