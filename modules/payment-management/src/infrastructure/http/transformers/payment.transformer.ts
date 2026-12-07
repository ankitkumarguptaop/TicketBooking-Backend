import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { Payment } from 'modules/payment-management/src/domain/payment/payment';
import { PaymentResponse } from '../responses/payment.response';

export class PaymentTransformer extends Transformer<Payment, PaymentResponse> {
  transform(payment: Payment): PaymentResponse {
    return {
      uuid: payment.uuid,
      booking_uuid: payment.booking_uuid,
      amount_minor: payment.amount_minor,
      currency: payment.currency,
      status: payment.status,
      gateway: payment.gateway,
      last_failure_reason: payment.last_failure_reason,
      refunded_amount_minor: payment.refunded_amount_minor,
      refunds: payment.refunds
        .getItems()
        .sort((a, b) => a.created_at.getTime() - b.created_at.getTime())
        .map((refund) => ({
          uuid: refund.uuid,
          amount_minor: refund.amount_minor,
          reason: refund.reason,
          status: refund.status,
          failure_reason: refund.failure_reason,
          processed_at: refund.processed_at,
          created_at: refund.created_at,
        })),
      paid_at: payment.paid_at,
      cancelled_at: payment.cancelled_at,
      created_at: payment.created_at,
    };
  }
}
