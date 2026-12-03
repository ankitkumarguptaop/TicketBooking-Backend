import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  FilterQuery,
  FindOptions,
} from '@mikro-orm/postgresql';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';

@Injectable()
export class UserAccountRepository extends EntityRepository<UserAccount> {
  constructor(em: EntityManager) {
    super(em, UserAccount);
  }

  async save(userAccount: UserAccount | UserAccount[]) {
    await this.em.persist(userAccount).flush();
  }

  async search(
    criteria: FilterQuery<UserAccount>,
    options: FindOptions<UserAccount, any>,
  ) {
    return this.findAndCount(criteria, options);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return (await this.count({ email })) > 0;
  }

  async existsWithRole(role: UserRole): Promise<boolean> {
    return (await this.count({ role })) > 0;
  }

  async findByUuids(uuids: string[]): Promise<UserAccount[]> {
    if (!uuids.length) return [];
    return this.find({ uuid: { $in: [...new Set(uuids)] } });
  }

  /** Accounts by uuid, for responses that show people referenced by uuid. */
  async mapByUuids(uuids: string[]): Promise<Map<string, UserAccount>> {
    const userAccounts = await this.findByUuids(uuids);
    return new Map(userAccounts.map((account) => [account.uuid, account]));
  }
}
