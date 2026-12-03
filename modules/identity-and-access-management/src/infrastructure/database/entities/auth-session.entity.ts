import { EntitySchema } from '@mikro-orm/core';
import { AuthSession } from 'modules/identity-and-access-management/src/domain/auth-session/auth-session';
import { SessionRevocationReasonType } from '../types/session-revocation-reason.type';

export const AuthSessionEntity = new EntitySchema<AuthSession>({
  class: AuthSession,
  tableName: 'auth_session',
  schema: process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    user_uuid: { type: 'uuid' },
    token_hash: { type: 'varchar', length: 64, hidden: true },
    device_name: { type: 'varchar', length: 100, nullable: true },
    user_agent: { type: 'varchar', length: 512, nullable: true },
    ip_address: { type: 'varchar', length: 45, nullable: true },
    last_used_at: { type: 'datetime' },
    idle_expires_at: { type: 'datetime' },
    absolute_expires_at: { type: 'datetime' },
    revoked_at: { type: 'datetime', nullable: true },
    revoked_reason: { type: SessionRevocationReasonType, nullable: true },
    version: { type: 'integer', version: true },
    created_at: {
      type: 'datetime',
      onCreate: () => new Date(),
    },
    updated_at: {
      type: 'datetime',
      onCreate: () => new Date(),
      onUpdate: () => new Date(),
    },
  },
});
