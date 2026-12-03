import { EntitySchema } from '@mikro-orm/core';
import { AdminAccessRequest } from 'modules/identity-and-access-management/src/domain/admin-access-request/admin-access-request';
import { AdminAccessRequestStatusType } from '../types/admin-access-request-status.type';

export const AdminAccessRequestEntity = new EntitySchema<AdminAccessRequest>({
  class: AdminAccessRequest,
  tableName: 'admin_access_request',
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
    reason: { type: 'varchar', length: 500 },
    status: { type: AdminAccessRequestStatusType },
    requested_at: { type: 'datetime' },
    decided_at: { type: 'datetime', nullable: true },
    decided_by_uuid: { type: 'uuid', nullable: true },
    decision_note: { type: 'varchar', length: 500, nullable: true },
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
