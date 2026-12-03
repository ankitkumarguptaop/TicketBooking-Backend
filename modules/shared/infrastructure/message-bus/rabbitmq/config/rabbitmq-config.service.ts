import { Inject, Injectable, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { credentials as RabbitMQCredentials } from 'amqplib';
import { ConfigType } from '../rabbitmq.interface';
import { RabbitmqRuntimeConfig } from './rabbitmq-runtime-config.service';
import {
  type IRabbitMqConfig,
  RABBITMQ_CONFIG,
  RABBITMQ_MODE,
  RabbitMqMode,
} from './rabbitmq-config.interface';

const PRODUCER_REQUIRED_VARIABLES = [
  'username',
  'password',
  'appName',
  'primaryQueueExchange',
  'primaryQueueExchangeType',
  'dsn',
  'heartbeatInterval',
];

const CONSUMER_REQUIRED_VARIABLES = [
  ...PRODUCER_REQUIRED_VARIABLES,
  'primaryQueue',
  'primaryQueueBindingKey',
  'primaryQueueRetryBindingKey',
  'retryQueue',
  'retryQueueBindingKey',
  'retryQueueExchange',
  'retryQueueExchangeType',
  'errorQueueRoutingKey',
  'delayedRetriesNumber',
  'immediateRetriesNumber',
  'retryQueueMessageTtl',
];

@Injectable()
export class RabbitmqConfigService {
  private readonly maxReconnectTries: number = 3;
  private readonly reconnectPolicy = true;
  private config: ConfigType;

  constructor(
    private readonly configService: ConfigService,
    private readonly runtimeConfig: RabbitmqRuntimeConfig,
    @Optional()
    @Inject(RABBITMQ_CONFIG)
    private readonly moduleConfig: IRabbitMqConfig,
    @Optional()
    @Inject(RABBITMQ_MODE)
    private readonly mode: RabbitMqMode = RabbitMqMode.CONSUMER,
  ) {
    this.config = {
      username: this.configService.get<string>('RABBITMQ_USERNAME')!,
      password: this.configService.get<string>('RABBITMQ_PASSWORD')!,
      appName: this.configService.get<string>('APP_NAME')!,
      heartbeatInterval: this.configService.get<number>(
        'RABBITMQ_HEARTBEAT_INTERVAL',
      )!,
      dsn: this.configService.get<string>('RABBITMQ_DSN')!,

      delayedRetriesNumber: Number.parseInt(
        this.configService.get<string>('RABBITMQ_DELAYED_RETRIES')!,
      ),
      immediateRetriesNumber: Number.parseInt(
        this.configService.get<string>('RABBITMQ_IMMEDIATE_RETRIES')!,
      ),
      retryQueueMessageTtl: Number.parseInt(
        this.configService.get<string>('RABBITMQ_RETRY_QUEUE_MESSAGE_TTL')!,
      ),
      consumeMessageLimit: Number.parseInt(
        this.configService.get<string>('RABBITMQ_CONSUME_MESSAGE_LIMIT')!,
      ),
      dispatchMessageLimit: Number.parseInt(
        this.configService.get<string>('RABBITMQ_DISPATCH_MESSAGE_LIMIT')!,
      ),
    };

    if (this.moduleConfig) {
      this.overrideConfig(this.moduleConfig);
    }
  }

  private overrideConfig(moduleConfig: IRabbitMqConfig) {
    if (moduleConfig.appName) this.config.appName = moduleConfig.appName;

    if (moduleConfig.primaryQueue)
      this.config.primaryQueue = moduleConfig.primaryQueue;
    if (moduleConfig.primaryQueueBindingKey)
      this.config.primaryQueueBindingKey = moduleConfig.primaryQueueBindingKey;
    if (moduleConfig.primaryQueueExchange)
      this.config.primaryQueueExchange = moduleConfig.primaryQueueExchange;
    if (moduleConfig.primaryQueueExchangeType)
      this.config.primaryQueueExchangeType =
        moduleConfig.primaryQueueExchangeType;
    if (moduleConfig.primaryQueueRetryBindingKey)
      this.config.primaryQueueRetryBindingKey =
        moduleConfig.primaryQueueRetryBindingKey;

    if (moduleConfig.retryQueue)
      this.config.retryQueue = moduleConfig.retryQueue;
    if (moduleConfig.retryQueueBindingKey)
      this.config.retryQueueBindingKey = moduleConfig.retryQueueBindingKey;
    if (moduleConfig.retryQueueExchange)
      this.config.retryQueueExchange = moduleConfig.retryQueueExchange;
    if (moduleConfig.retryQueueExchangeType)
      this.config.retryQueueExchangeType = moduleConfig.retryQueueExchangeType;

    if (moduleConfig.errorQueueRoutingKey)
      this.config.errorQueueRoutingKey = moduleConfig.errorQueueRoutingKey;
    if (moduleConfig.errorQueueExchange)
      this.config.errorQueueExchange = moduleConfig.errorQueueExchange;
    if (moduleConfig.errorQueueExchangeType)
      this.config.errorQueueExchangeType = moduleConfig.errorQueueExchangeType;
  }

  validateConfig() {
    const requiredVariables =
      this.mode === RabbitMqMode.PRODUCER
        ? PRODUCER_REQUIRED_VARIABLES
        : CONSUMER_REQUIRED_VARIABLES;

    const missingVariables = requiredVariables.filter(
      (variable) =>
        this.config[variable] === undefined || this.config[variable] === null,
    );

    if (missingVariables.length === 0)
      console.log(
        `All prerequisites are met for RabbitMQ for app: ${this.config.appName}`,
      );
    else {
      missingVariables.forEach((variable) => {
        console.log(`Missing required environment variable: ${variable}`);
      });
      process.exit(1);
    }
  }

  getConfig() {
    return this.runtimeConfig.mergeWithBase(this.config);
  }

  getConnectionString() {
    return this.config.dsn;
  }

  getConnectionParams() {
    return {
      credentials: RabbitMQCredentials.plain(
        this.config.username,
        this.config.password,
      ),
      heartbeat: this.config.heartbeatInterval || 30,
    };
  }

  getMaxReconnectTrialsData() {
    return {
      maxReconnectTries: this.maxReconnectTries,
      reconnectPolicy: this.reconnectPolicy,
    };
  }
}
