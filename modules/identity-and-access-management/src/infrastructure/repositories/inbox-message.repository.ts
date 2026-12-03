import { Injectable } from '@nestjs/common';
import { InboxMessageRepository } from 'modules/shared/infrastructure/repository/inbox-message/inbox-message.repository';

@Injectable()
export class IdentityAndAccessManagementInboxMessageRepository extends InboxMessageRepository {
  protected override readonly schema =
    process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA ?? 'public';
}
