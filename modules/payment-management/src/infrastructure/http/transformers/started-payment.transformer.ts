import { Transformer } from 'modules/shared/infrastructure/http/transformers/transformer';
import { StartedPaymentResponse } from '../responses/payment.response';
import type { StartedPayment } from 'modules/payment-management/src/features/start-payment/start-payment.handler';
import { PaymentTransformer } from './payment.transformer';

export class StartedPaymentTransformer extends Transformer<
  StartedPayment,
  StartedPaymentResponse
> {
  transform(started: StartedPayment): StartedPaymentResponse {
    return {
      payment: new PaymentTransformer().transform(started.payment),
      client_secret: started.client_secret,
    };
  }
}
