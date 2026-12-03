import { Injectable } from '@nestjs/common';
import { FilterQuery } from '@mikro-orm/core';
import { ListAdminAccessRequestsQuery } from './list-admin-access-requests.query';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { AdminAccessRequest } from '../../domain/admin-access-request/admin-access-request';

/** Newest first. Small table (one row per request), so no pagination yet. */
@Injectable()
export class ListAdminAccessRequestsHandler {
  constructor(private readonly repository: AdminAccessRequestRepository) {}

  async handle(query: ListAdminAccessRequestsQuery) {
    const where: FilterQuery<AdminAccessRequest> = {
      ...(query.status && { status: query.status }),
      ...(query.user_uuid && { user_uuid: query.user_uuid }),
    };

    return this.repository.search(where);
  }
}
