import { Injectable } from '@nestjs/common';
import { InboxMessageRepository } from 'modules/shared/infrastructure/repository/inbox-message/inbox-message.repository';

@Injectable()
export class PaymentManagementInboxMessageRepository extends InboxMessageRepository {
  protected override readonly schema =
    process.env.DB_PAYMENT_MANAGEMENT_SCHEMA ?? 'public';
}
