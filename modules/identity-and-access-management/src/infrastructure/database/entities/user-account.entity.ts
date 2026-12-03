import { EntitySchema } from '@mikro-orm/core';
import { UserAccount } from 'modules/identity-and-access-management/src/domain/user-account/user-account';
import { UserRoleType } from '../types/user-role.type';

export const UserAccountEntity = new EntitySchema<UserAccount>({
  class: UserAccount,
  tableName: 'user_account',
  schema: process.env.DB_IDENTITY_AND_ACCESS_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    email: { type: 'varchar', length: 320, unique: true },
    password_hash: { type: 'varchar', length: 255, hidden: true },
    full_name: { type: 'varchar', length: 100 },
    phone: { type: 'varchar', length: 16 },
    role: { type: UserRoleType },
    email_verified_at: { type: 'datetime', nullable: true },
    phone_verified_at: { type: 'datetime', nullable: true },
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
