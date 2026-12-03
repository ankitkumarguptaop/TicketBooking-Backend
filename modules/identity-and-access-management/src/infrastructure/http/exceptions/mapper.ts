import {
  ProblemDocument,
  ProblemDocumentExtension,
} from 'http-problem-details';
import { ErrorMapper } from 'http-problem-details-mapper';
import {
  AlreadyVerified,
  EmailAlreadyRegistered,
  EmailNotVerified,
  InvalidCredentials,
  InvalidEmail,
  InvalidFullName,
  InvalidPhone,
  SuperAdminAlreadyExists,
  SuperAdminRoleImmutable,
  UserAccountIsNotAdmin,
  UserAccountNotFound,
} from 'modules/identity-and-access-management/src/domain/user-account/exceptions/exceptions';
import {
  InvalidRefreshToken,
  RefreshTokenReuseDetected,
  SessionExpired,
  SessionNotFound,
  SessionRevoked,
} from 'modules/identity-and-access-management/src/domain/auth-session/exceptions/exceptions';
import {
  ConcurrentVerificationUpdate,
  NoVerificationCode,
  VerificationCodeExpired,
  VerificationCodeInvalid,
  VerificationCodeLocked,
  VerificationResendTooSoon,
  VerificationSessionExpired,
} from 'modules/identity-and-access-management/src/domain/verification-code/exceptions/exceptions';
import {
  AdminAccessRequestAlreadyPending,
  AdminAccessRequestNotFound,
  AdminAccessRequestNotPending,
  InvalidAdminAccessReason,
  InvalidDecisionNote,
  NotEligibleForAdminAccess,
} from 'modules/identity-and-access-management/src/domain/admin-access-request/exceptions/exceptions';
import {
  BadRequestMapper,
  ConflictMapper,
  ForbiddenMapper,
  NotFoundMapper,
  TooManyRequestsMapper,
  UnauthorizedMapper,
  UnprocessableEntityMapper,
} from 'modules/shared/infrastructure/http/exceptions/mappers';

export class InvalidEmailExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidEmail);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_EMAIL',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class InvalidFullNameExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidFullName);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_FULL_NAME',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class InvalidPhoneExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidPhone);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_PHONE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class EmailAlreadyRegisteredExceptionMapper extends ErrorMapper {
  constructor() {
    super(EmailAlreadyRegistered);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'EMAIL_ALREADY_REGISTERED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class InvalidCredentialsExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidCredentials);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_CREDENTIALS',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class UserAccountNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(UserAccountNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'USER_ACCOUNT_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class EmailNotVerifiedExceptionMapper extends ErrorMapper {
  constructor() {
    super(EmailNotVerified);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'EMAIL_NOT_VERIFIED',
    });
    return ForbiddenMapper.mapError(error, extension);
  }
}

export class AlreadyVerifiedExceptionMapper extends ErrorMapper {
  constructor() {
    super(AlreadyVerified);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'ALREADY_VERIFIED',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class SuperAdminRoleImmutableExceptionMapper extends ErrorMapper {
  constructor() {
    super(SuperAdminRoleImmutable);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SUPER_ADMIN_ROLE_IMMUTABLE',
    });
    return ForbiddenMapper.mapError(error, extension);
  }
}

export class UserAccountIsNotAdminExceptionMapper extends ErrorMapper {
  constructor() {
    super(UserAccountIsNotAdmin);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'USER_ACCOUNT_IS_NOT_ADMIN',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class SuperAdminAlreadyExistsExceptionMapper extends ErrorMapper {
  constructor() {
    super(SuperAdminAlreadyExists);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SUPER_ADMIN_ALREADY_EXISTS',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class InvalidRefreshTokenExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidRefreshToken);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_REFRESH_TOKEN',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class SessionExpiredExceptionMapper extends ErrorMapper {
  constructor() {
    super(SessionExpired);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SESSION_EXPIRED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class SessionRevokedExceptionMapper extends ErrorMapper {
  constructor() {
    super(SessionRevoked);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SESSION_REVOKED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class RefreshTokenReuseDetectedExceptionMapper extends ErrorMapper {
  constructor() {
    super(RefreshTokenReuseDetected);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'REFRESH_TOKEN_REUSE_DETECTED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class SessionNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(SessionNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'SESSION_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class VerificationResendTooSoonExceptionMapper extends ErrorMapper {
  constructor() {
    super(VerificationResendTooSoon);
  }
  mapError(error: VerificationResendTooSoon): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'VERIFICATION_RESEND_TOO_SOON',
      retry_after_seconds: error.retry_after_seconds,
    });
    return TooManyRequestsMapper.mapError(error, extension);
  }
}

export class NoVerificationCodeExceptionMapper extends ErrorMapper {
  constructor() {
    super(NoVerificationCode);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'NO_VERIFICATION_CODE',
    });
    return UnprocessableEntityMapper.mapError(error, extension);
  }
}

export class VerificationCodeInvalidExceptionMapper extends ErrorMapper {
  constructor() {
    super(VerificationCodeInvalid);
  }
  mapError(error: VerificationCodeInvalid): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'VERIFICATION_CODE_INVALID',
      attempts_left: error.attempts_left,
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class VerificationCodeExpiredExceptionMapper extends ErrorMapper {
  constructor() {
    super(VerificationCodeExpired);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'VERIFICATION_CODE_EXPIRED',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class VerificationCodeLockedExceptionMapper extends ErrorMapper {
  constructor() {
    super(VerificationCodeLocked);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'VERIFICATION_CODE_LOCKED',
    });
    return TooManyRequestsMapper.mapError(error, extension);
  }
}

export class ConcurrentVerificationUpdateExceptionMapper extends ErrorMapper {
  constructor() {
    super(ConcurrentVerificationUpdate);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'CONCURRENT_VERIFICATION_UPDATE',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class VerificationSessionExpiredExceptionMapper extends ErrorMapper {
  constructor() {
    super(VerificationSessionExpired);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'VERIFICATION_SESSION_EXPIRED',
    });
    return UnauthorizedMapper.mapError(error, extension);
  }
}

export class InvalidAdminAccessReasonExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidAdminAccessReason);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_ADMIN_ACCESS_REASON',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class InvalidDecisionNoteExceptionMapper extends ErrorMapper {
  constructor() {
    super(InvalidDecisionNote);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'INVALID_DECISION_NOTE',
    });
    return BadRequestMapper.mapError(error, extension);
  }
}

export class NotEligibleForAdminAccessExceptionMapper extends ErrorMapper {
  constructor() {
    super(NotEligibleForAdminAccess);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'NOT_ELIGIBLE_FOR_ADMIN_ACCESS',
    });
    return ForbiddenMapper.mapError(error, extension);
  }
}

export class AdminAccessRequestAlreadyPendingExceptionMapper extends ErrorMapper {
  constructor() {
    super(AdminAccessRequestAlreadyPending);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'ADMIN_ACCESS_REQUEST_ALREADY_PENDING',
    });
    return ConflictMapper.mapError(error, extension);
  }
}

export class AdminAccessRequestNotFoundExceptionMapper extends ErrorMapper {
  constructor() {
    super(AdminAccessRequestNotFound);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'ADMIN_ACCESS_REQUEST_NOT_FOUND',
    });
    return NotFoundMapper.mapError(error, extension);
  }
}

export class AdminAccessRequestNotPendingExceptionMapper extends ErrorMapper {
  constructor() {
    super(AdminAccessRequestNotPending);
  }
  mapError(error: Error): ProblemDocument {
    const extension = new ProblemDocumentExtension({
      type_constant: 'ADMIN_ACCESS_REQUEST_NOT_PENDING',
    });
    return ConflictMapper.mapError(error, extension);
  }
}
