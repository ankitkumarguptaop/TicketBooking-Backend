import {
  AuthenticationRequiredExceptionMapper,
  DtoValidationExceptionMapper,
  ForbiddenExceptionMapper,
  InsufficientRoleExceptionMapper,
  NotFoundExceptionMapper,
  NotImplementedExceptionMapper,
  OptimisticLockExceptionMapper,
  ThrottlerExceptionMapper,
  UnauthorizedExceptionMapper,
  UniqueConstraintViolationExceptionMapper,
  ValidationPipeExceptionMapper,
} from './mappers';
import { BaseMapperRegistryFactory } from './mapper-registry-factory';

export class SharedRegistryFactory extends BaseMapperRegistryFactory {
  getMappers() {
    return [
      new DtoValidationExceptionMapper(),
      new ValidationPipeExceptionMapper(),
      new UniqueConstraintViolationExceptionMapper(),
      new OptimisticLockExceptionMapper(),
      new UnauthorizedExceptionMapper(),
      new AuthenticationRequiredExceptionMapper(),
      new InsufficientRoleExceptionMapper(),
      new ForbiddenExceptionMapper(),
      new NotFoundExceptionMapper(),
      new NotImplementedExceptionMapper(),
      new ThrottlerExceptionMapper(),
    ];
  }
}
