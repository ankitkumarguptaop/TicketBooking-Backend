import { EntitySchema } from '@mikro-orm/core';
import { Refund } from 'modules/payment-management/src/domain/refund/refund';
import { RefundStatusType } from '../types/refund-status.type';
import { RefundReasonType } from '../types/refund-reason.type';

export const RefundEntity = new EntitySchema<Refund>({
  class: Refund,
  tableName: 'refund',
  schema: process.env.DB_PAYMENT_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    payment: {
      kind: 'm:1',
      entity: 'Payment',
      fieldName: 'payment_id',
      hidden: true,
    },
    amount_minor: { type: 'integer' },
    reason: { type: RefundReasonType },
    status: { type: RefundStatusType },
    source_message_id: { type: 'uuid', unique: true },
    gateway_refund_id: { type: 'varchar', length: 255, nullable: true },
    failure_reason: { type: 'varchar', length: 500, nullable: true },
    processed_at: { type: 'datetime', nullable: true },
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
