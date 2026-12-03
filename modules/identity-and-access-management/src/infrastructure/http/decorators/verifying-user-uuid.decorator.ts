import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RequestWithVerifyingUser } from '../guards/verification-token.guard';

/** The user the verification cookie belongs to. Use with VerificationTokenGuard. */
export const VerifyingUserUuid = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const user_uuid = context
      .switchToHttp()
      .getRequest<RequestWithVerifyingUser>().verifying_user_uuid;
    if (!user_uuid) {
      throw new Error('VerifyingUserUuid used without VerificationTokenGuard');
    }
    return user_uuid;
  },
);
