export class InvalidAdminAccessReason extends Error {
  constructor(min: number, max: number) {
    super(`Reason must be between ${min} and ${max} characters`);
    this.name = 'InvalidAdminAccessReason';
  }
}

export class InvalidDecisionNote extends Error {
  constructor(max: number) {
    super(`Note must be at most ${max} characters`);
    this.name = 'InvalidDecisionNote';
  }
}

/** Only a verified USER may ask; admins and the super admin can't. */
export class NotEligibleForAdminAccess extends Error {
  constructor(why: 'already_admin' | 'email_not_verified') {
    super(
      why === 'already_admin'
        ? 'You already have admin rights'
        : 'Verify your email before requesting admin access',
    );
    this.name = 'NotEligibleForAdminAccess';
  }
}

/** One open request per user at a time. */
export class AdminAccessRequestAlreadyPending extends Error {
  constructor() {
    super('You already have a pending admin access request');
    this.name = 'AdminAccessRequestAlreadyPending';
  }
}

/** Unknown request, or someone else's (same answer on purpose). */
export class AdminAccessRequestNotFound extends Error {
  constructor() {
    super('Admin access request not found');
    this.name = 'AdminAccessRequestNotFound';
  }
}

/** Approve/reject/cancel on a request that was already decided. */
export class AdminAccessRequestNotPending extends Error {
  constructor(status: string) {
    super(`This request is already ${status}`);
    this.name = 'AdminAccessRequestNotPending';
  }
}
