import { Injectable } from '@nestjs/common';
import { QueryOrder } from '@mikro-orm/core';
import { UserAccountRepository } from '../../infrastructure/repositories/user-account.repository';
import { AdminAccessRequestRepository } from '../../infrastructure/repositories/admin-access-request.repository';
import { UserAccount } from '../../domain/user-account/user-account';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

export interface AdminList {
  admins: UserAccount[];
  admin_since: Map<string, Date>;
}

@Injectable()
export class ListAdminsHandler {
  constructor(
    private readonly userAccountRepository: UserAccountRepository,
    private readonly adminAccessRequestRepository: AdminAccessRequestRepository,
  ) {}

  async handle(): Promise<AdminList> {
    const admins = await this.userAccountRepository.find(
      { role: { $in: [UserRole.ADMIN, UserRole.SUPER_ADMIN] } },
      { orderBy: { created_at: QueryOrder.ASC } },
    );
    const admin_since =
      await this.adminAccessRequestRepository.findLatestApprovalByUserUuids(
        admins.map((admin) => admin.uuid),
      );

    return { admins, admin_since };
  }
}
