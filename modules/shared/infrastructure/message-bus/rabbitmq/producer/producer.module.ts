import { DynamicModule, Module, Type } from '@nestjs/common';
import { DispatchMessages } from '../../cli-commands/dispatch-messages';
import { RabbitmqModule } from '../config/rabbitmq.module';
import { OutboxMessageRepository } from 'modules/shared/infrastructure/repository/outbox-message/outbox-message.repository';
import { OutboxMessageRelay } from '../../outbox-message-relay.service';
import { ProducerService } from './producer.service';
import { OutboxMessage } from 'modules/shared/domain/outbox-message/outbox-message.entity';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import {
  IRabbitMqConfig,
  RabbitMqMode,
} from '../config/rabbitmq-config.interface';

@Module({})
export class ProducerModule {
  static forRoot(config: Type<IRabbitMqConfig>): DynamicModule {
    return {
      module: ProducerModule,
      imports: [
        RabbitmqModule.forRoot(config, RabbitMqMode.PRODUCER),
        MikroOrmModule.forFeature([OutboxMessage]),
      ],
      providers: [
        DispatchMessages,
        ProducerService,
        OutboxMessageRepository,
        OutboxMessageRelay,
      ],
    };
  }
}
