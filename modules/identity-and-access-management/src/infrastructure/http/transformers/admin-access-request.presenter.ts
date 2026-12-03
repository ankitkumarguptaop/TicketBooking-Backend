import { Injectable } from '@nestjs/common';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { AdminAccessRequest } from 'modules/identity-and-access-management/src/domain/admin-access-request/admin-access-request';
import { UserAccountRepository } from '../../repositories/user-account.repository';
import { AdminAccessRequestTransformer } from './admin-access-request.transformer';
import { AdminAccessRequestResponse } from '../responses/admin-access-request.response';

/**
 * Loads the requester and decider of each request in one query and hands
 * them to the transformer. Shared by every admin-access-request controller.
 */
@Injectable()
export class AdminAccessRequestPresenter {
  constructor(
    private readonly resourceManager: ResourceManager,
    private readonly userAccountRepository: UserAccountRepository,
  ) {}

  async item(request: AdminAccessRequest): Promise<AdminAccessRequestResponse> {
    const [response] = await this.collection([request]);
    return response;
  }

  async collection(
    requests: AdminAccessRequest[],
  ): Promise<AdminAccessRequestResponse[]> {
    const people = await this.userAccountRepository.mapByUuids(
      requests.flatMap((request) =>
        request.decided_by_uuid
          ? [request.user_uuid, request.decided_by_uuid]
          : [request.user_uuid],
      ),
    );
    return this.resourceManager.collection(
      requests,
      new AdminAccessRequestTransformer(people),
    );
  }
}
