import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  FilterQuery,
  QueryOrder,
} from '@mikro-orm/postgresql';
import { AdminAccessRequest } from 'modules/identity-and-access-management/src/domain/admin-access-request/admin-access-request';
import { AdminAccessRequestStatus } from 'modules/identity-and-access-management/src/domain/admin-access-request/enums/admin-access-request-status.enum';

@Injectable()
export class AdminAccessRequestRepository extends EntityRepository<AdminAccessRequest> {
  constructor(em: EntityManager) {
    super(em, AdminAccessRequest);
  }

  async save(request: AdminAccessRequest | AdminAccessRequest[]) {
    await this.em.persist(request).flush();
  }

  async findPendingByUserUuid(
    user_uuid: string,
  ): Promise<AdminAccessRequest | null> {
    return this.findOne({
      user_uuid,
      status: AdminAccessRequestStatus.PENDING,
    });
  }

  async search(
    criteria: FilterQuery<AdminAccessRequest>,
  ): Promise<AdminAccessRequest[]> {
    return this.find(criteria, { orderBy: { requested_at: QueryOrder.DESC } });
  }

  /** When each of these users last had a request approved (= admin since). */
  async findLatestApprovalByUserUuids(
    user_uuids: string[],
  ): Promise<Map<string, Date>> {
    if (!user_uuids.length) return new Map();

    const approved = await this.find(
      {
        user_uuid: { $in: user_uuids },
        status: AdminAccessRequestStatus.APPROVED,
      },
      { orderBy: { decided_at: QueryOrder.ASC } },
    );

    return new Map(
      approved.map((request) => [request.user_uuid, request.decided_at!]),
    );
  }
}
