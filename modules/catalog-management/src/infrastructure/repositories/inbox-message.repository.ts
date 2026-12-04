import { Injectable } from '@nestjs/common';
import { InboxMessageRepository } from 'modules/shared/infrastructure/repository/inbox-message/inbox-message.repository';

@Injectable()
export class CatalogManagementInboxMessageRepository extends InboxMessageRepository {
  protected override readonly schema =
    process.env.DB_CATALOG_MANAGEMENT_SCHEMA ?? 'public';
}
