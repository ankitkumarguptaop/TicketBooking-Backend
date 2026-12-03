import { Module } from '@nestjs/common';
import { MailerModule } from 'modules/shared/infrastructure/mailer/mailer.module';
import { EMAIL_SENDER } from '../../domain/messaging/interfaces/email-sender.interface';
import { SMS_SENDER } from '../../domain/messaging/interfaces/sms-sender.interface';
import { MailerEmailSender } from './mailer-email-sender';
import { LogSmsSender } from './log-sms-sender';

/** Binds the email and SMS interfaces to their adapters. */
@Module({
  imports: [MailerModule],
  providers: [
    { provide: EMAIL_SENDER, useClass: MailerEmailSender },
    { provide: SMS_SENDER, useClass: LogSmsSender },
  ],
  exports: [EMAIL_SENDER, SMS_SENDER],
})
export class MessagingModule {}
