import { Inject, Injectable } from '@nestjs/common';
import {
  Transactional,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import {
  PAYABLE_BOOKINGS,
  type PayableBookings,
} from 'modules/shared/infrastructure/payable-booking/payable-booking.port';
import { Payment } from '../../domain/payment/payment';
import {
  PAYMENT_GATEWAY,
  type GatewayIntent,
  type PaymentGateway,
} from '../../domain/payment/interfaces/payment-gateway';
import { BookingNotPayable } from '../../domain/payment/exceptions/exceptions';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { StartPaymentCommand } from './start-payment.command';

export interface StartedPayment {
  payment: Payment;
  checkout_url: string | null;
}

/**
 * Starts (or resumes) paying for a booking. Safe to call any number of
 * times: the same booking always gets the same payment and the same
 * PaymentIntent, so a double click or a network retry can't charge twice.
 *
 *   1. transaction: find the booking's active payment, or create one (CREATED).
 *      The unique index on payment(booking_uuid) where not cancelled makes
 *      two parallel calls end up with one row.
 *   2. no transaction: ask Stripe for the Checkout Session, idempotency key =
 *      payment uuid. A crash before step 3 just means the next call gets the
 *      same intent back from Stripe.
 *   3. transaction: remember the intent id on the payment.
 *
 * No database transaction is held open while Stripe is called.
 */
@Injectable()
export class StartPaymentHandler {
  constructor(
    @Inject(PAYABLE_BOOKINGS) private readonly payableBookings: PayableBookings,
    @Inject(PAYMENT_GATEWAY) private readonly gateway: PaymentGateway,
    private readonly paymentRepository: PaymentRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
  ) {}

  async handle(command: StartPaymentCommand): Promise<StartedPayment> {
    let payment = await this.findOrStart(command);

    // Paid already (or refunded): nothing left to pay.
    if (!payment.isOpen()) return { payment, checkout_url: null };

    const intent = payment.gateway_payment_id
      ? await this.gateway.retrieveIntent(payment.gateway_payment_id)
      : await this.gateway.createIntent({
          idempotency_key: payment.uuid,
          amount_minor: payment.amount_minor,
          currency: payment.currency,
          payment_uuid: payment.uuid,
          booking_uuid: payment.booking_uuid,
          customer_email: command.user_email,
        });

    payment = await this.attach(payment.uuid, intent);
    return {
      payment,
      checkout_url: payment.isOpen() ? intent.checkout_url : null,
    };
  }

  private async findOrStart(command: StartPaymentCommand): Promise<Payment> {
    try {
      return await this.start(command);
    } catch (error) {
      // Lost the race with a parallel call for the same booking: use its payment.
      if (!(error instanceof UniqueConstraintViolationException)) throw error;
      return this.start(command);
    }
  }

  @Transactional()
  private async start(command: StartPaymentCommand): Promise<Payment> {
    const { user_uuid } = command;
    const { booking_uuid } = command.payload;

    const existing =
      await this.paymentRepository.findActiveForBooking(booking_uuid);
    if (existing) {
      if (!existing.belongsTo(user_uuid)) throw new BookingNotPayable();
      return existing;
    }

    const now = new Date();
    const booking = await this.payableBookings.findForPayment(booking_uuid);
    // Someone else's booking reads as "not payable", like "not found".
    if (
      !booking ||
      booking.user_uuid !== user_uuid ||
      !booking.is_pending ||
      booking.hold_expires_at.getTime() <= now.getTime()
    ) {
      throw new BookingNotPayable();
    }

    const payment = Payment.start({
      booking_uuid,
      user_uuid,
      amount_minor: booking.amount_minor,
      currency: booking.currency,
      now,
    });
    await this.paymentRepository.save(payment);
    return payment;
  }

  @Transactional()
  private async attach(uuid: string, intent: GatewayIntent): Promise<Payment> {
    const payment = (await this.paymentRepository.findByUuid(uuid))!;
    const now = new Date();

    payment.attachGatewayPayment(intent.gateway_payment_id, now);
    // The intent may already be paid (the webhook is on its way): record it now.
    if (intent.status === 'succeeded' && intent.paid_at) {
      payment.succeed(intent.paid_at, now);
    } else if (intent.last_failure_reason) {
      payment.recordFailedAttempt(intent.last_failure_reason, now);
    }

    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
    return payment;
  }
}
