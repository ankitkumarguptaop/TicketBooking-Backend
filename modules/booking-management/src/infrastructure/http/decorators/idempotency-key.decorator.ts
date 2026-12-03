import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

/** Printable ASCII, no spaces; a UUID v4 from the client is typical. */
const KEY_PATTERN = /^[\x21-\x7E]{1,255}$/;

/**
 * The Idempotency-Key header: required, 1-255 visible ASCII chars.
 * Only checks the shape; storing and replaying is the handler's job.
 *
 *   handle(@IdempotencyKey() idempotency_key: string)
 */
export const IdempotencyKey = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const value = ctx.switchToHttp().getRequest<Request>().headers[
      'idempotency-key'
    ];
    if (typeof value !== 'string' || !KEY_PATTERN.test(value)) {
      throw new BadRequestException(
        'Idempotency-Key header is required (1-255 visible ASCII characters)',
      );
    }
    return value;
  },
);
