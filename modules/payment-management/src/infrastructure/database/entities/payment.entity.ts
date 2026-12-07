import { EntitySchema } from '@mikro-orm/core';
import { Payment } from 'modules/payment-management/src/domain/payment/payment';
import { PaymentStatusType } from '../types/payment-status.type';

export const PaymentEntity = new EntitySchema<Payment>({
  class: Payment,
  tableName: 'payment',
  schema: process.env.DB_PAYMENT_MANAGEMENT_SCHEMA,
  properties: {
    id: {
      type: 'integer',
      primary: true,
      autoincrement: true,
      hidden: true,
    },
    uuid: { type: 'uuid', unique: true },
    booking_uuid: { type: 'uuid' },
    user_uuid: { type: 'uuid' },
    amount_minor: { type: 'integer' },
    currency: { type: 'char', length: 3 },
    status: { type: PaymentStatusType },
    gateway: { type: 'varchar', length: 20 },
    gateway_payment_id: { type: 'varchar', length: 255, nullable: true },
    last_failure_reason: { type: 'varchar', length: 500, nullable: true },
    refunds: {
      kind: '1:m',
      entity: 'Refund',
      mappedBy: 'payment',
    },
    refunded_amount_minor: { type: 'integer' },
    paid_at: { type: 'datetime', nullable: true },
    cancelled_at: { type: 'datetime', nullable: true },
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
