import { Injectable } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { RejectAdminAccessRequestCommand } from './reject-admin-access-request.command';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { AdminAccessRequest } from '../../domain/admin-access-request/admin-access-request';
import { AdminAccessRequestNotFound } from '../../domain/admin-access-request/exceptions/exceptions';

@Injectable()
export class RejectAdminAccessRequestHandler {
  constructor(
    private readonly adminAccessRequestRepository: AdminAccessRequestRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  /** Two super-admin tabs deciding at once: the version column makes one fail (409). */
  @Transactional()
  async handle(
    command: RejectAdminAccessRequestCommand,
  ): Promise<AdminAccessRequest> {
    const request = await this.adminAccessRequestRepository.findOne({
      uuid: command.request_uuid,
    });
    if (!request) throw new AdminAccessRequestNotFound();

    request.reject(command.super_admin_uuid, command.payload.note, new Date());

    await this.adminAccessRequestRepository.save(request);
    await this.outboxMessageRepository.storeOutboxMessages(
      request.getMessages(),
    );

    return request;
  }
}
