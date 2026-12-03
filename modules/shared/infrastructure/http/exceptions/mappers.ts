import {
  BadRequestException,
  ForbiddenException,
  HttpStatus,
  NotFoundException,
  NotImplementedException,
  UnauthorizedException,
} from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import {
  ProblemDocument,
  ProblemDocumentExtension,
} from 'http-problem-details';
import { ErrorMapper } from 'http-problem-details-mapper';
import { DtoValidation } from './exceptions';
import {
  OptimisticLockError,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import {
  AuthenticationRequired,
  InsufficientRole,
} from 'modules/shared/domain/authentication/exceptions/exceptions';

export class BadRequestMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Bad Request',
        detail: error.message,
        status: HttpStatus.BAD_REQUEST,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class UnauthorizedMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Unauthorized',
        detail: error.message,
        status: HttpStatus.UNAUTHORIZED,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class NotFoundMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Resource Not Found',
        detail: error.message,
        status: HttpStatus.NOT_FOUND,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class ForbiddenMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Forbidden',
        detail: error.message,
        status: HttpStatus.FORBIDDEN,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class ConflictMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Conflict',
        detail: error.message,
        status: HttpStatus.CONFLICT,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class UnprocessableEntityMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Unprocessable Entity',
        detail: error.message,
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class TooManyRequestsMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Too Many Requests',
        detail: error.message,
        status: HttpStatus.TOO_MANY_REQUESTS,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class NotImplementedMapper {
  static mapError(
    error: Error,
    extension?: ProblemDocumentExtension,
  ): ProblemDocument {
    return new ProblemDocument(
      {
        title: 'Not Implemented',
        detail: error.message,
        status: HttpStatus.NOT_IMPLEMENTED,
        type: '/problem/' + error.name,
      },
      extension,
    );
  }
}

export class DtoValidationExceptionMapper extends ErrorMapper {
  constructor() {
    super(DtoValidation);
  }

  mapError(error: Error): ProblemDocument {
    const response =
      error instanceof DtoValidation ? error.getResponse() : null;
    const extension = new ProblemDocumentExtension({
      type_constant: 'DTO_VIOLATION',
      invalid_params:
        response && typeof response === 'object'
          ? (response as any)?.message
          : null,
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class ValidationPipeExceptionMapper extends ErrorMapper {
  constructor() {
    super(BadRequestException);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_UUID',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class UniqueConstraintViolationExceptionMapper extends ErrorMapper {
  constructor() {
    super(UniqueConstraintViolationException);
  }

  mapError(error: UniqueConstraintViolationException): ProblemDocument {
    const match = error.message.match(/Key \((.*?)\)=\((.*?)\)/);
    const field = match?.[1];

    const extension = new ProblemDocumentExtension({
      type_constant: 'UNIQUE_CONSTRAINT_VIOLATION',
      detail: field ? `${field} already exists.` : error.message,
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class UnauthorizedExceptionMapper extends ErrorMapper {
  constructor() {
    super(UnauthorizedException);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'UNAUTHORIZED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class AuthenticationRequiredExceptionMapper extends ErrorMapper {
  constructor() {
    super(AuthenticationRequired);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'AUTHENTICATION_REQUIRED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class ForbiddenExceptionMapper extends ErrorMapper {
  constructor() {
    super(ForbiddenException);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'FORBIDDEN',
    });
    return ForbiddenMapper.mapError(error, extension);
  }
}

export class InsufficientRoleExceptionMapper extends ErrorMapper {
  constructor() {
    super(InsufficientRole);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INSUFFICIENT_ROLE',
    });
    return ForbiddenMapper.mapError(error, extension);
  }
}

export class NotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(NotFoundException);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class NotImplementedExceptionMapper extends ErrorMapper {
  constructor() {
    super(NotImplementedException);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'NOT_IMPLEMENTED',
    });
    return NotImplementedMapper.mapError(error, extension);
  }
}

export class ThrottlerExceptionMapper extends ErrorMapper {
  constructor() {
    super(ThrottlerException);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'TOO_MANY_REQUESTS',
    });
    return TooManyRequestsMapper.mapError(error, extension);
  }
}

export class OptimisticLockExceptionMapper extends ErrorMapper {
  constructor() {
    super(OptimisticLockError);
  }

  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'CONCURRENT_UPDATE',
    });
    return ConflictMapper.mapError(new ConcurrentUpdate(), extension);
  }
}

class ConcurrentUpdate extends Error {
  constructor() {
    super('This resource was changed by another request. Reload and try again');
    this.name = 'ConcurrentUpdate';
  }
}
