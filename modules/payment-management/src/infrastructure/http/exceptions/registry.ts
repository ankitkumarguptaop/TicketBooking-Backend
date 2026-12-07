import {
  PaymentNotFoundExceptionMapper,
  BookingNotPayableExceptionMapper,
  InvalidPaymentTransitionExceptionMapper,
  InvalidPaymentAmountExceptionMapper,
  RefundExceedsPaymentExceptionMapper,
  RefundNotFoundExceptionMapper,
  InvalidWebhookSignatureExceptionMapper,
  PaymentGatewayUnavailableExceptionMapper,
} from './mapper';
import { BaseMapperRegistryFactory } from 'modules/shared/infrastructure/http/exceptions/mapper-registry-factory';

export class PaymentManagementRegistryFactory extends BaseMapperRegistryFactory {
  getMappers() {
    return [
      new PaymentNotFoundExceptionMapper(),
      new BookingNotPayableExceptionMapper(),
      new InvalidPaymentTransitionExceptionMapper(),
      new InvalidPaymentAmountExceptionMapper(),
      new RefundExceedsPaymentExceptionMapper(),
      new RefundNotFoundExceptionMapper(),
      new InvalidWebhookSignatureExceptionMapper(),
      new PaymentGatewayUnavailableExceptionMapper(),
    ];
  }
}
