import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { CancelAdminAccessRequestCommand } from './cancel-admin-access-request.command';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { AdminAccessRequestNotFound } from '../../domain/admin-access-request/exceptions/exceptions';

@Injectable()
export class CancelAdminAccessRequestHandler {
  constructor(
    private readonly adminAccessRequestRepository: AdminAccessRequestRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  @Transactional()
  async handle(command: CancelAdminAccessRequestCommand): Promise<void> {
    const request = await this.adminAccessRequestRepository.findOne({
      uuid: command.request_uuid,
    });
    if (!request) throw new AdminAccessRequestNotFound();

    request.cancel(command.user_uuid, new Date());

    await this.adminAccessRequestRepository.save(request);
    await this.outboxMessageRepository.storeOutboxMessages(
      request.getMessages(),
    );
  }
}
