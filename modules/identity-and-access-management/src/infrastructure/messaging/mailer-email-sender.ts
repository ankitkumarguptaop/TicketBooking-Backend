import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';
import { withRetry } from 'modules/shared/infrastructure/network/with-retry';
import {
  EmailMessage,
  EmailSender,
} from '../../domain/messaging/interfaces/email-sender.interface';

/** SMTP through the shared MailerModule (timeouts set there), retried with backoff. */
@Injectable()
export class MailerEmailSender implements EmailSender {
  constructor(private readonly mailerService: MailerService) {}

  async send(message: EmailMessage): Promise<void> {
    await withRetry(() => this.mailerService.sendMail(message), 3, 300);
  }
}
