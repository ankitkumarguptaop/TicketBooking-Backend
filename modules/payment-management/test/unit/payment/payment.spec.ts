import { faker } from '@faker-js/faker';
import { Payment } from 'modules/payment-management/src/domain/payment/payment';
import { PaymentStatus } from 'modules/payment-management/src/domain/payment/enums/payment-status.enum';
import { RefundReason } from 'modules/payment-management/src/domain/payment/enums/refund-reason.enum';
import { RefundStatus } from 'modules/payment-management/src/domain/payment/enums/refund-status.enum';
import {
  InvalidPaymentAmount,
  InvalidPaymentTransition,
  RefundExceedsPayment,
} from 'modules/payment-management/src/domain/payment/exceptions/exceptions';
import { PaymentSucceededEvent } from 'modules/payment-management/src/domain/payment/events/payment-succeeded.event';
import { RefundProcessedEvent } from 'modules/payment-management/src/domain/payment/events/refund-processed.event';
import { RefundFailedEvent } from 'modules/payment-management/src/domain/payment/events/refund-failed.event';
import { ProcessRefundCommand } from 'modules/payment-management/src/domain/payment/commands/process-refund.command';
import { PaymentMother } from './payment.mother';

jest.mock('@mikro-orm/core', () => {
  class MockCollection<T> {
    private items: T[] = [];
    public readonly add = jest.fn((item: T) => {
      this.items.push(item);
      return item;
    });
    public readonly getItems = jest.fn(() => this.items);
  }
  return {
    ...jest.requireActual('@mikro-orm/core'),
    Collection: MockCollection,
  };
});

const now = new Date('2026-12-07T10:00:00Z');
const later = new Date('2026-12-07T10:05:00Z');

const refundOf = (
  payment: Payment,
  amount_minor: number,
  reason = RefundReason.BOOKING_CANCELLED,
) =>
  payment.requestRefund({
    amount_minor,
    reason,
    source_message_id: faker.string.uuid(),
    now: later,
  });

describe('Payment', () => {
  describe('start', () => {
    it('starts CREATED, with no money taken', () => {
      const payment = new PaymentMother(now).open();

      expect(payment.status).toBe(PaymentStatus.CREATED);
      expect(payment.isOpen()).toBe(true);
      expect(payment.paid_at).toBeNull();
      expect(payment.refunded_amount_minor).toBe(0);
    });

    it.each([0, -100, 10.5])('refuses an amount of %p', (amount_minor) => {
      expect(() =>
        Payment.start({
          booking_uuid: faker.string.uuid(),
          user_uuid: faker.string.uuid(),
          amount_minor,
          currency: 'INR',
          now,
        }),
      ).toThrow(InvalidPaymentAmount);
    });

    it('keeps one gateway payment: a different id is refused, the same is a no-op', () => {
      const payment = new PaymentMother(now).open();
      const id = payment.gateway_payment_id!;

      expect(() => payment.attachGatewayPayment(id, later)).not.toThrow();
      expect(() => payment.attachGatewayPayment('pi_other', later)).toThrow(
        InvalidPaymentTransition,
      );
    });
  });

  describe('succeed', () => {
    it('records the money and raises PaymentSucceeded with paid_at', () => {
      const payment = new PaymentMother(now).open();

      payment.succeed(now, later);

      expect(payment.status).toBe(PaymentStatus.SUCCEEDED);
      expect(payment.paid_at).toEqual(now);
      const [event] = payment.getMessages();
      expect(event).toBeInstanceOf(PaymentSucceededEvent);
      expect(event.getBody()).toMatchObject({
        payment_uuid: payment.uuid,
        booking_uuid: payment.booking_uuid,
        amount_minor: payment.amount_minor,
        paid_at: now,
      });
    });

    it('is idempotent: a second webhook raises no second event', () => {
      const payment = new PaymentMother(now).open();

      payment.succeed(now, later);
      payment.succeed(now, later);

      expect(payment.getMessages()).toHaveLength(1);
    });

    it('still records money taken after the payment was cancelled', () => {
      const payment = new PaymentMother(now).open();
      payment.cancel(now);

      payment.succeed(later, later);

      expect(payment.status).toBe(PaymentStatus.SUCCEEDED);
      expect(payment.getMessages()[0]).toBeInstanceOf(PaymentSucceededEvent);
    });

    it('keeps a declined attempt as a message only, the payment stays open', () => {
      const payment = new PaymentMother(now).open();

      payment.recordFailedAttempt('Your card was declined.', later);

      expect(payment.isOpen()).toBe(true);
      expect(payment.last_failure_reason).toBe('Your card was declined.');
    });
  });

  describe('cancel', () => {
    it('cancels an open payment, twice is fine', () => {
      const payment = new PaymentMother(now).open();

      payment.cancel(later);
      payment.cancel(later);

      expect(payment.status).toBe(PaymentStatus.CANCELLED);
      expect(payment.cancelled_at).toEqual(later);
    });

    it('refuses to cancel a paid payment', () => {
      const payment = new PaymentMother(now).paid();

      expect(() => payment.cancel(later)).toThrow(InvalidPaymentTransition);
    });
  });

  describe('refunds', () => {
    it('records a pending refund and asks for it to be processed', () => {
      const payment = new PaymentMother(now).withAmount(60000).paid();

      const refund = refundOf(payment, 30000);

      expect(refund.status).toBe(RefundStatus.PENDING);
      expect(payment.refundableAmount()).toBe(30000);
      const [command] = payment.getMessages();
      expect(command).toBeInstanceOf(ProcessRefundCommand);
      expect(command.getBody()).toEqual({
        payment_uuid: payment.uuid,
        refund_uuid: refund.uuid,
      });
    });

    it('is idempotent per source message: the same event refunds once', () => {
      const payment = new PaymentMother(now).paid();
      const source_message_id = faker.string.uuid();
      const request = {
        amount_minor: 1000,
        reason: RefundReason.BOOKING_CANCELLED,
        source_message_id,
        now: later,
      };

      const first = payment.requestRefund(request);
      const second = payment.requestRefund(request);

      expect(second).toBe(first);
      expect(payment.refunds.getItems()).toHaveLength(1);
      expect(payment.getMessages()).toHaveLength(1);
    });

    it('never refunds more than was paid, pending refunds included', () => {
      const payment = new PaymentMother(now).withAmount(60000).paid();
      refundOf(payment, 40000);

      expect(() => refundOf(payment, 20001)).toThrow(RefundExceedsPayment);
      expect(() => refundOf(payment, 20000)).not.toThrow();
    });

    it('refuses to refund money that was never taken', () => {
      const payment = new PaymentMother(now).open();

      expect(() => refundOf(payment, 1000)).toThrow(InvalidPaymentTransition);
    });

    it('a succeeded refund moves the payment to partially refunded, then refunded', () => {
      const payment = new PaymentMother(now).withAmount(60000).paid();
      const first = refundOf(payment, 20000);
      const second = refundOf(payment, 40000);

      payment.markRefundSucceeded(first.uuid, later);
      expect(payment.status).toBe(PaymentStatus.PARTIALLY_REFUNDED);
      expect(payment.refunded_amount_minor).toBe(20000);

      payment.markRefundSucceeded(second.uuid, later);
      expect(payment.status).toBe(PaymentStatus.REFUNDED);
      expect(payment.refunded_amount_minor).toBe(60000);

      const processed = payment
        .getMessages()
        .filter((message) => message instanceof RefundProcessedEvent);
      expect(processed).toHaveLength(2);
    });

    it('settles a refund once: a second success is ignored', () => {
      const payment = new PaymentMother(now).withAmount(60000).paid();
      const refund = refundOf(payment, 20000);

      payment.markRefundSucceeded(refund.uuid, later);
      payment.markRefundSucceeded(refund.uuid, later);

      expect(payment.refunded_amount_minor).toBe(20000);
    });

    it('a failed refund frees its amount again and raises RefundFailed', () => {
      const payment = new PaymentMother(now).withAmount(60000).paid();
      const refund = refundOf(payment, 60000);

      payment.markRefundFailed(refund.uuid, 'insufficient_funds', later);

      expect(refund.status).toBe(RefundStatus.FAILED);
      expect(payment.refundableAmount()).toBe(60000);
      expect(payment.status).toBe(PaymentStatus.SUCCEEDED);
      expect(payment.getMessages().at(-1)).toBeInstanceOf(RefundFailedEvent);
    });
  });
});
