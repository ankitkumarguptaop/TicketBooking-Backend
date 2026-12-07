import { randomUUID } from 'node:crypto';
import type { Payment } from '../payment/payment';
import { RefundReason } from '../payment/enums/refund-reason.enum';
import { RefundStatus } from '../payment/enums/refund-status.enum';

/**
 * Money going back for one payment. Part of the Payment aggregate: created
 * and changed only through Payment, which checks the refund total.
 */
export class Refund {
  id: number;
  uuid: string;
  payment: Payment;
  amount_minor: number;
  reason: RefundReason;
  status: RefundStatus;
  /** The message that asked for it; unique, so a redelivery can't refund twice. */
  source_message_id: string;
  gateway_refund_id: string | null;
  failure_reason: string | null;
  processed_at: Date | null;
  created_at: Date;
  updated_at: Date;

  static of(
    payment: Payment,
    params: {
      amount_minor: number;
      reason: RefundReason;
      source_message_id: string;
      now: Date;
    },
  ): Refund {
    const refund = new Refund();
    refund.uuid = randomUUID();
    refund.payment = payment;
    refund.amount_minor = params.amount_minor;
    refund.reason = params.reason;
    refund.status = RefundStatus.PENDING;
    refund.source_message_id = params.source_message_id;
    refund.gateway_refund_id = null;
    refund.failure_reason = null;
    refund.processed_at = null;
    refund.created_at = params.now;
    refund.updated_at = params.now;
    return refund;
  }

  succeed(now: Date): void {
    this.status = RefundStatus.SUCCEEDED;
    this.failure_reason = null;
    this.processed_at = now;
    this.updated_at = now;
  }

  fail(failure_reason: string | null, now: Date): void {
    this.status = RefundStatus.FAILED;
    this.failure_reason = failure_reason;
    this.processed_at = now;
    this.updated_at = now;
  }

  isPending(): boolean {
    return this.status === RefundStatus.PENDING;
  }
}
