import { Injectable } from '@nestjs/common';
import { OutboxMessageRepository } from 'modules/shared/infrastructure/repository/outbox-message/outbox-message.repository';

@Injectable()
export class IdentityAndAccessManagementOutboxMessageRepository extends OutboxMessageRepository {
  protected override readonly schema =
    process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA;
}
