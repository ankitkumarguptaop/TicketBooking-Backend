import { Injectable, Logger } from '@nestjs/common';
import { Transactional } from '@mikro-orm/core';
import { RequestRefundCommand } from './request-refund.command';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { PaymentManagementOutboxMessageRepository } from '../../infrastructure/repositories/outbox-message.repository';
import { PaymentNotFound } from '../../domain/payment/exceptions/exceptions';

/**
 * Step 1 of a refund: record it on the payment (PENDING) and put
 * ProcessRefundCommand in the outbox, in one transaction. Nothing talks to
 * Stripe here, so this can't half-happen. Step 2 is ProcessRefundHandler.
 */
@Injectable()
export class RequestRefundHandler {
  private readonly logger = new Logger(RequestRefundHandler.name);

  constructor(
    private readonly paymentRepository: PaymentRepository,
    private readonly outboxMessageRepository: PaymentManagementOutboxMessageRepository,
  ) {}

  @Transactional()
  async handle(command: RequestRefundCommand): Promise<void> {
    if (command.amount_minor <= 0) return; // RefundPolicy said nothing back.

    const payment = await this.paymentRepository.findPaidForBooking(
      command.booking_uuid,
    );
    if (!payment) {
      // Booked before the payment module existed (old pay stand-in): there
      // is no money to give back. Anything else is a real problem: throw,
      // so the message is retried and then lands in the error queue.
      if (
        !(await this.paymentRepository.existsForBooking(command.booking_uuid))
      ) {
        this.logger.warn(
          `No payment for booking ${command.booking_uuid}, refund skipped`,
        );
        return;
      }
      throw new PaymentNotFound();
    }

    payment.requestRefund({
      amount_minor: command.amount_minor,
      reason: command.reason,
      source_message_id: command.source_message_id,
      now: new Date(),
    });

    await this.paymentRepository.save(payment);
    await this.outboxMessageRepository.storeOutboxMessages(
      payment.getMessages(),
    );
  }
}
