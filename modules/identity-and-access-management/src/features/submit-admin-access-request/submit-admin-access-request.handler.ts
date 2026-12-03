import { Injectable } from '@nestjs/common';
import {
  Transactional,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { SubmitAdminAccessRequestCommand } from './submit-admin-access-request.command';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { IdentityAndAccessManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { AdminAccessRequest } from '../../domain/admin-access-request/admin-access-request';
import { AdminAccessRequestAlreadyPending } from '../../domain/admin-access-request/exceptions/exceptions';
import { UserAccountNotFound } from '../../domain/user-account/exceptions/exceptions';

@Injectable()
export class SubmitAdminAccessRequestHandler {
  constructor(
    private readonly adminAccessRequestRepository: AdminAccessRequestRepository,
    private readonly userAccountRepository: UserAccountRepository,
    private readonly outboxMessageRepository: IdentityAndAccessManagementOutboxMessageRepository,
  ) {}

  /** The early check gives a clear error; the partial unique index wins any race. */
  @Transactional()
  async handle(
    command: SubmitAdminAccessRequestCommand,
  ): Promise<AdminAccessRequest> {
    const requester = await this.userAccountRepository.findOne({
      uuid: command.user_uuid,
    });
    if (!requester) throw new UserAccountNotFound();

    if (
      await this.adminAccessRequestRepository.findPendingByUserUuid(
        requester.uuid,
      )
    ) {
      throw new AdminAccessRequestAlreadyPending();
    }

    const request = AdminAccessRequest.submit({
      requester,
      reason: command.payload.reason,
      now: new Date(),
    });

    try {
      await this.adminAccessRequestRepository.save(request);
    } catch (error) {
      if (error instanceof UniqueConstraintViolationException) {
        throw new AdminAccessRequestAlreadyPending();
      }
      throw error;
    }

    await this.outboxMessageRepository.storeOutboxMessages(
      request.getMessages(),
    );

    return request;
  }
}
