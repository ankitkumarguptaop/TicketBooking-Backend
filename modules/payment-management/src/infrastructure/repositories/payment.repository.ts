import { Injectable } from '@nestjs/common';
import {
  EntityManager,
  EntityRepository,
  QueryOrder,
} from '@mikro-orm/postgresql';
import { Payment } from 'modules/payment-management/src/domain/payment/payment';
import { PaymentStatus } from 'modules/payment-management/src/domain/payment/enums/payment-status.enum';
import { RefundStatus } from 'modules/payment-management/src/domain/payment/enums/refund-status.enum';
import { Refund } from 'modules/payment-management/src/domain/refund/refund';

const PAID = [
  PaymentStatus.SUCCEEDED,
  PaymentStatus.PARTIALLY_REFUNDED,
  PaymentStatus.REFUNDED,
];

@Injectable()
export class PaymentRepository extends EntityRepository<Payment> {
  constructor(em: EntityManager) {
    super(em, Payment);
  }

  async save(payment: Payment | Payment[]) {
    await this.em.persist(payment).flush();
  }

  async findByUuid(uuid: string): Promise<Payment | null> {
    return this.findOne({ uuid }, { populate: ['refunds'] });
  }

  async findByGatewayPaymentId(
    gateway: string,
    gateway_payment_id: string,
  ): Promise<Payment | null> {
    return this.findOne(
      { gateway, gateway_payment_id },
      { populate: ['refunds'] },
    );
  }

  /** The payment of this booking that isn't cancelled (at most one: unique index). */
  async findActiveForBooking(booking_uuid: string): Promise<Payment | null> {
    return this.findOne(
      { booking_uuid, status: { $ne: PaymentStatus.CANCELLED } },
      { populate: ['refunds'] },
    );
  }

  /** The payment that took this booking's money, if any. */
  async findPaidForBooking(booking_uuid: string): Promise<Payment | null> {
    return this.findOne(
      { booking_uuid, status: { $in: PAID } },
      { populate: ['refunds'] },
    );
  }

  async existsForBooking(booking_uuid: string): Promise<boolean> {
    return (await this.count({ booking_uuid })) > 0;
  }

  async findByRefundUuid(refund_uuid: string): Promise<Payment | null> {
    return this.findOne(
      { refunds: { uuid: refund_uuid } },
      { populate: ['refunds'] },
    );
  }

  async findByGatewayRefundId(
    gateway_refund_id: string,
  ): Promise<Payment | null> {
    return this.findOne(
      { refunds: { gateway_refund_id } },
      { populate: ['refunds'] },
    );
  }

  /** Waiting for money since before `before`: served by payment_created_created_at_index. */
  async findStaleOpenUuids(before: Date, limit: number): Promise<string[]> {
    const payments = await this.find(
      { status: PaymentStatus.CREATED, created_at: { $lt: before } },
      { fields: ['uuid'], orderBy: { created_at: QueryOrder.ASC }, limit },
    );
    return payments.map((payment) => payment.uuid);
  }

  /** Refunds with no final answer since before `before`: served by refund_pending_created_at_index. */
  async findStalePendingRefunds(
    before: Date,
    limit: number,
  ): Promise<Array<{ payment_uuid: string; refund_uuid: string }>> {
    const refunds = await this.em.find(
      Refund,
      { status: RefundStatus.PENDING, created_at: { $lt: before } },
      {
        populate: ['payment'],
        orderBy: { created_at: QueryOrder.ASC },
        limit,
      },
    );
    return refunds.map((refund) => ({
      payment_uuid: refund.payment.uuid,
      refund_uuid: refund.uuid,
    }));
  }
}
