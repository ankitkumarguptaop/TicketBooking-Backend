import { HttpStatus } from '@nestjs/common';
import {
  ProblemDocument,
  ProblemDocumentExtension,
} from 'http-problem-details';
import { ErrorMapper } from 'http-problem-details-mapper';
import {
  BookingNotPayable,
  InvalidPaymentAmount,
  InvalidPaymentTransition,
  InvalidWebhookSignature,
  PaymentGatewayUnavailable,
  PaymentNotFound,
  RefundExceedsPayment,
  RefundNotFound,
} from 'modules/payment-management/src/domain/payment/exceptions/exceptions';
import {
  BadRequestMapper,
  ConflictMapper,
  NotFoundMapper,
  UnprocessableEntityMapper,
} from 'modules/shared/infrastructure/http/exceptions/mappers';

export class PaymentNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(PaymentNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'PAYMENT_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class BookingNotPayableExceptionMapper extends ErrorMapper {
  constructor() {
    super(BookingNotPayable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'BOOKING_NOT_PAYABLE',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class InvalidPaymentTransitionExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidPaymentTransition);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_PAYMENT_TRANSITION',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class InvalidPaymentAmountExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidPaymentAmount);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_PAYMENT_AMOUNT',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class RefundExceedsPaymentExceptionMapper extends ErrorMapper {
  constructor() {
    super(RefundExceedsPayment);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'REFUND_EXCEEDS_PAYMENT',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class RefundNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(RefundNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'REFUND_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class InvalidWebhookSignatureExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidWebhookSignature);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_WEBHOOK_SIGNATURE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

/** 503: the client may retry the same request (it is idempotent). */
export class PaymentGatewayUnavailableExceptionMapper extends ErrorMapper {
  constructor() {
    super(PaymentGatewayUnavailable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'PAYMENT_GATEWAY_UNAVAILABLE',
    });
    return new ProblemDocument(
      {
        title: 'Service Unavailable',
        detail: error.message,
        status: HttpStatus.SERVICE_UNAVAILABLE,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}
