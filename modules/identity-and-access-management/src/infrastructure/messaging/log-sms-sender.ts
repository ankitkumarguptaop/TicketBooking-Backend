import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SmsMessage,
  SmsSender,
} from '../../domain/messaging/interfaces/sms-sender.interface';

/** Dev stand-in: prints the SMS to the log. Refuses to start in production. */
@Injectable()
export class LogSmsSender implements SmsSender {
  private readonly logger = new Logger('SMS');

  constructor(configService: ConfigService) {
    if (configService.get<string>('NODE_ENV') === 'production') {
      throw new Error(
        'LogSmsSender must not be used in production. Bind SMS_SENDER to a real provider.',
      );
    }
  }

  send(message: SmsMessage): Promise<void> {
    this.logger.warn(`to ${message.to}: ${message.text}`);
    return Promise.resolve();
  }
}
