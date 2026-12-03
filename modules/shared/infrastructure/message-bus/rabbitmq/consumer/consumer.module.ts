import { DynamicModule, Module, Type } from '@nestjs/common';
import { HandleMessages } from '../../cli-commands/handle-messages';
import { RabbitmqModule } from '../config/rabbitmq.module';
import { InboxMessageRepository } from 'modules/shared/infrastructure/repository/inbox-message/inbox-message.repository';
import { InboxMessage } from 'modules/shared/domain/inbox-message/inbox-message.entity';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConsumerService } from './consumer.service';
import { InboxMessageHandler } from '../../inbox-message-handler.service';
import { SignatureTypes } from '../signature-types';
import {
  IRabbitMqConfig,
  RabbitMqMode,
} from '../config/rabbitmq-config.interface';

@Module({})
export class ConsumerModule {
  static forSignatureTypes(
    signatureTypes: Type<SignatureTypes>,
    config: Type<IRabbitMqConfig>,
  ): DynamicModule {
    return {
      module: ConsumerModule,
      imports: [
        RabbitmqModule.forRoot(config, RabbitMqMode.CONSUMER),
        MikroOrmModule.forFeature([InboxMessage]),
      ],
      providers: [
        HandleMessages,
        ConsumerService,
        { provide: SignatureTypes, useClass: signatureTypes },
        InboxMessageHandler,
        InboxMessageRepository,
      ],
    };
  }
}
