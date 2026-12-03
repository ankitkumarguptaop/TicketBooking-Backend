import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  QueryOrder,
} from '@mikro-orm/postgresql';
import { AuthSession } from 'modules/identity-and-access-management/src/domain/auth-session/auth-session';

@Injectable()
export class AuthSessionRepository extends EntityRepository<AuthSession> {
  constructor(em: EntityManager) {
    super(em, AuthSession);
  }

  async save(authSession: AuthSession | AuthSession[]) {
    await this.em.persist(authSession).flush();
  }

  /** Not revoked and not past either expiry, most recently used first. */
  async findActiveByUserUuid(
    user_uuid: string,
    now: Date,
  ): Promise<AuthSession[]> {
    return this.find(
      {
        user_uuid,
        revoked_at: null,
        idle_expires_at: { $gt: now },
        absolute_expires_at: { $gt: now },
      },
      { orderBy: { last_used_at: QueryOrder.DESC } },
    );
  }

  /** Housekeeping: sessions dead for longer than the retention period. */
  async deleteDeadBefore(cutoff: Date): Promise<number> {
    return this.nativeDelete({
      $or: [
        { revoked_at: { $lt: cutoff } },
        { absolute_expires_at: { $lt: cutoff } },
        { idle_expires_at: { $lt: cutoff } },
      ],
    });
  }
}
