import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthenticatedUser } from 'modules/shared/domain/authentication/authenticated-user.interface';

export const currentUserFactory = (
  field: keyof AuthenticatedUser | undefined,
  context: ExecutionContext,
) => {
  const { user } = context.switchToHttp().getRequest<Request>();

  return field ? user?.[field] : user;
};

export const CurrentUser = createParamDecorator(currentUserFactory);
