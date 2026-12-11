import { randomUUID } from 'node:crypto';
import { Collection } from '@mikro-orm/core';
import { Command } from 'modules/shared/domain/common/command';
import { Event } from 'modules/shared/domain/common/event';
import { Refund } from '../refund/refund';
import { PaymentStatus } from './enums/payment-status.enum';
import { RefundStatus } from './enums/refund-status.enum';
import {
  InvalidPaymentAmount,
  InvalidPaymentTransition,
  RefundExceedsPayment,
  RefundNotFound,
} from './exceptions/exceptions';
import {
  RequestRefundInterface,
  StartPaymentInterface,
} from './interfaces/payment';
import { PaymentSucceededEvent } from './events/payment-succeeded.event';
import { RefundProcessedEvent } from './events/refund-processed.event';
import { RefundFailedEvent } from './events/refund-failed.event';
import { ProcessRefundCommand } from './commands/process-refund.command';

const MESSAGES = Symbol('messages');

/** Payments only ever go through this gateway today (Stripe, test mode). */
export const DEFAULT_GATEWAY = 'stripe';

/**
 * The money for one booking. Owns its refunds, so "total refunds <= amount
 * paid" is checked in one place, under one version lock.
 *
 *   created ──succeed──▶ succeeded ──refund──▶ partially_refunded ──▶ refunded
 *      │                    ▲
 *      └──cancel──▶ cancelled ──succeed (the gateway took the money anyway)
 *
 * The gateway is the source of truth for "was money taken". succeed() records
 * that fact whatever we thought before, even on a cancelled payment: booking
 * then rejects it and the money is refunded. Never ignoring a capture is what
 * keeps money from getting lost.
 */
export class Payment {
  [MESSAGES]: Array<Command | Event> = [];

  private get messages(): Array<Command | Event> {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  booking_uuid: string;
  user_uuid: string;
  /** Copied from the booking when the payment started; never from the client. */
  amount_minor: number;
  currency: string;
  status: PaymentStatus;
  gateway: string;
  /** The gateway's id for this payment (a Stripe Checkout Session; older rows a PaymentIntent), set once it exists. */
  gateway_payment_id: string | null;
  /** Last decline message (card declined, ...): the user may retry. */
  last_failure_reason: string | null;
  refunds: Collection<Refund>;
  /** Sum of refunds the gateway confirmed. */
  refunded_amount_minor: number;
  paid_at: Date | null;
  cancelled_at: Date | null;
  /** Optimistic lock: webhook, reconciliation and refunds can't overwrite each other. */
  version: number;
  created_at: Date;
  updated_at: Date;

  static start(params: StartPaymentInterface): Payment {
    const { amount_minor, now } = params;
    if (!Number.isInteger(amount_minor) || amount_minor <= 0) {
      throw new InvalidPaymentAmount();
    }

    const payment = new Payment();
    payment.uuid = randomUUID();
    payment.booking_uuid = params.booking_uuid;
    payment.user_uuid = params.user_uuid;
    payment.amount_minor = amount_minor;
    payment.currency = params.currency;
    payment.status = PaymentStatus.CREATED;
    payment.gateway = DEFAULT_GATEWAY;
    payment.gateway_payment_id = null;
    payment.last_failure_reason = null;
    payment.refunds = new Collection<Refund>(payment);
    payment.refunded_amount_minor = 0;
    payment.paid_at = null;
    payment.cancelled_at = null;
    payment.created_at = now;
    payment.updated_at = now;
    return payment;
  }

  /** The gateway created its side (PaymentIntent). Same id again is a no-op. */
  attachGatewayPayment(gateway_payment_id: string, now: Date): void {
    if (this.gateway_payment_id === gateway_payment_id) return;
    if (this.gateway_payment_id !== null) {
      throw new InvalidPaymentTransition(
        this.status,
        'linked to another gateway payment',
      );
    }
    this.gateway_payment_id = gateway_payment_id;
    this.updated_at = now;
  }

  /** A card was declined. Not final: the user can try again while the hold lasts. */
  recordFailedAttempt(reason: string | null, now: Date): void {
    if (this.status !== PaymentStatus.CREATED) return;
    this.last_failure_reason = reason;
    this.updated_at = now;
  }

  /**
   * The gateway took the money. Idempotent: a second webhook, or the
   * reconciliation job finding it again, changes nothing and raises no
   * second PaymentSucceeded.
   */
  succeed(paid_at: Date, now: Date): void {
    if (this.isPaid()) return;

    this.status = PaymentStatus.SUCCEEDED;
    this.paid_at = paid_at;
    this.last_failure_reason = null;
    this.updated_at = now;

    this.messages.push(
      new PaymentSucceededEvent({
        payment_uuid: this.uuid,
        booking_uuid: this.booking_uuid,
        user_uuid: this.user_uuid,
        amount_minor: this.amount_minor,
        currency: this.currency,
        paid_at,
      }),
    );
  }

  /** The booking's hold ended and the gateway confirmed nothing was taken. */
  cancel(now: Date): void {
    if (this.status === PaymentStatus.CANCELLED) return;
    if (this.status !== PaymentStatus.CREATED) {
      throw new InvalidPaymentTransition(this.status, 'cancelled');
    }
    this.status = PaymentStatus.CANCELLED;
    this.cancelled_at = now;
    this.updated_at = now;
  }

  /**
   * Records a refund and asks for it to be processed (ProcessRefundCommand).
   * Idempotent per source message: the same event delivered twice returns
   * the refund it already created.
   */
  requestRefund(params: RequestRefundInterface): Refund {
    const existing = this.refunds
      .getItems()
      .find((refund) => refund.source_message_id === params.source_message_id);
    if (existing) return existing;

    if (!this.isPaid()) {
      throw new InvalidPaymentTransition(this.status, 'refunded');
    }
    const { amount_minor, now } = params;
    if (!Number.isInteger(amount_minor) || amount_minor <= 0) {
      throw new InvalidPaymentAmount();
    }
    const refundable = this.refundableAmount();
    if (amount_minor > refundable) throw new RefundExceedsPayment(refundable);

    const refund = Refund.of(this, {
      amount_minor,
      reason: params.reason,
      source_message_id: params.source_message_id,
      now,
    });
    this.refunds.add(refund);
    // Touch the row so the version column guards concurrent refund requests.
    this.updated_at = now;

    this.messages.push(
      new ProcessRefundCommand({
        payment_uuid: this.uuid,
        refund_uuid: refund.uuid,
      }),
    );
    return refund;
  }

  attachGatewayRefund(
    refund_uuid: string,
    gateway_refund_id: string,
    now: Date,
  ): void {
    const refund = this.refundFor(refund_uuid);
    if (refund.gateway_refund_id === gateway_refund_id) return;
    refund.gateway_refund_id = gateway_refund_id;
    this.updated_at = now;
  }

  /** The gateway gave the money back. Idempotent. */
  markRefundSucceeded(refund_uuid: string, now: Date): void {
    const refund = this.refundFor(refund_uuid);
    if (refund.status !== RefundStatus.PENDING) return;

    refund.succeed(now);
    this.refunded_amount_minor += refund.amount_minor;
    this.status =
      this.refunded_amount_minor >= this.amount_minor
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;
    this.updated_at = now;

    this.messages.push(
      new RefundProcessedEvent({
        refund_uuid: refund.uuid,
        payment_uuid: this.uuid,
        booking_uuid: this.booking_uuid,
        user_uuid: this.user_uuid,
        amount_minor: refund.amount_minor,
        total_refunded_minor: this.refunded_amount_minor,
        currency: this.currency,
        reason: refund.reason,
        processed_at: now,
      }),
    );
  }

  /** The gateway refused. The amount becomes refundable again; a human decides what next. */
  markRefundFailed(
    refund_uuid: string,
    failure_reason: string | null,
    now: Date,
  ): void {
    const refund = this.refundFor(refund_uuid);
    if (refund.status !== RefundStatus.PENDING) return;

    refund.fail(failure_reason, now);
    this.updated_at = now;

    this.messages.push(
      new RefundFailedEvent({
        refund_uuid: refund.uuid,
        payment_uuid: this.uuid,
        booking_uuid: this.booking_uuid,
        amount_minor: refund.amount_minor,
        currency: this.currency,
        failure_reason,
        failed_at: now,
      }),
    );
  }

  /** Paid minus every refund that is done or still on its way. */
  refundableAmount(): number {
    const reserved = this.refunds
      .getItems()
      .filter((refund) => refund.status !== RefundStatus.FAILED)
      .reduce((sum, refund) => sum + refund.amount_minor, 0);
    return this.amount_minor - reserved;
  }

  refundFor(refund_uuid: string): Refund {
    const refund = this.refunds
      .getItems()
      .find((item) => item.uuid === refund_uuid);
    if (!refund) throw new RefundNotFound();
    return refund;
  }

  findRefundByGatewayId(gateway_refund_id: string): Refund | null {
    return (
      this.refunds
        .getItems()
        .find((item) => item.gateway_refund_id === gateway_refund_id) ?? null
    );
  }

  /** Still waiting for the money. */
  isOpen(): boolean {
    return this.status === PaymentStatus.CREATED;
  }

  /** Money was taken at some point (it may since have been refunded). */
  isPaid(): boolean {
    return [
      PaymentStatus.SUCCEEDED,
      PaymentStatus.PARTIALLY_REFUNDED,
      PaymentStatus.REFUNDED,
    ].includes(this.status);
  }

  belongsTo(user_uuid: string): boolean {
    return this.user_uuid === user_uuid;
  }

  getMessages(): Array<Command | Event> {
    return this[MESSAGES] || [];
  }
}
