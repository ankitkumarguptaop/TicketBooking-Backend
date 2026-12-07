import { Injectable } from '@nestjs/common';
import { GetPaymentQuery } from './get-payment.query';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';
import { Payment } from '../../domain/payment/payment';
import { PaymentNotFound } from '../../domain/payment/exceptions/exceptions';

@Injectable()
export class GetPaymentHandler {
  constructor(private readonly paymentRepository: PaymentRepository) {}

  async handle(query: GetPaymentQuery): Promise<Payment> {
    const payment = await this.paymentRepository.findByUuid(query.payment_uuid);
    // Someone else's payment reads as "not found".
    if (!payment?.belongsTo(query.user_uuid)) throw new PaymentNotFound();
    return payment;
  }
}
