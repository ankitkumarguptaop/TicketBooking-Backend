import { randomUUID } from 'node:crypto';
import { Event } from 'modules/shared/domain/common/event';
import { Command } from 'modules/shared/domain/common/command';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import { VerificationChannel } from '../verification-code/enums/verification-channel.enum';
import { AdminAccessRequestStatus } from './enums/admin-access-request-status.enum';
import {
  AdminAccessRequestNotFound,
  AdminAccessRequestNotPending,
  InvalidAdminAccessReason,
  InvalidDecisionNote,
  NotEligibleForAdminAccess,
} from './exceptions/exceptions';
import { SubmitAdminAccessRequestInterface } from './interfaces/admin-access-request';
import { AdminAccessRequestedEvent } from './events/admin-access-requested.event';
import { AdminAccessApprovedEvent } from './events/admin-access-approved.event';
import { AdminAccessRejectedEvent } from './events/admin-access-rejected.event';
import { AdminAccessRequestCancelledEvent } from './events/admin-access-request-cancelled.event';

/** Enough to tell the super admin why; short enough to read in a list. */
const REASON_MIN = 10;
const REASON_MAX = 500;
const NOTE_MAX = 500;

const MESSAGES = Symbol('messages');

/**
 * A user's request to become ADMIN.
 *
 * Invariants:
 *  - only a USER with a verified email can submit one
 *  - reason is 10-500 characters after trimming
 *  - only pending requests change, and every change is final
 *  - only the requester can cancel; only a super admin decides (the route's
 *    role guard checks that: the domain has no notion of "caller")
 *  - at most one pending request per user (handler check + partial unique index)
 *
 * Approving does NOT change the user's role here: that is another
 * aggregate, changed by the consumer of AdminAccessApproved.
 */
export class AdminAccessRequest {
  [MESSAGES]: Array<Command | Event> = [];

  private get messages(): Array<Command | Event> {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  /** The requester. Referenced by uuid only. */
  user_uuid: string;
  reason: string;
  status: AdminAccessRequestStatus;
  requested_at: Date;
  /** Set once the request leaves pending. */
  decided_at: Date | null;
  /** The super admin who approved/rejected; null when cancelled. */
  decided_by_uuid: string | null;
  /** Optional message from the super admin (e.g. why it was rejected). */
  decision_note: string | null;
  version: number;
  created_at: Date;
  updated_at: Date;

  static submit(params: SubmitAdminAccessRequestInterface): AdminAccessRequest {
    const { requester, now } = params;

    if (requester.role !== UserRole.USER) {
      throw new NotEligibleForAdminAccess('already_admin');
    }
    if (!requester.isVerified(VerificationChannel.EMAIL)) {
      throw new NotEligibleForAdminAccess('email_not_verified');
    }

    const reason = (params.reason ?? '').trim();
    if (reason.length < REASON_MIN || reason.length > REASON_MAX) {
      throw new InvalidAdminAccessReason(REASON_MIN, REASON_MAX);
    }

    const request = new AdminAccessRequest();
    request.uuid = randomUUID();
    request.user_uuid = requester.uuid;
    request.reason = reason;
    request.status = AdminAccessRequestStatus.PENDING;
    request.requested_at = now;
    request.decided_at = null;
    request.decided_by_uuid = null;
    request.decision_note = null;
    request.created_at = now;
    request.updated_at = now;

    request.messages.push(
      new AdminAccessRequestedEvent({
        request_uuid: request.uuid,
        user_uuid: requester.uuid,
        requested_at: now,
      }),
    );
    return request;
  }

  approve(super_admin_uuid: string, note: string | undefined, now: Date): void {
    this.decide(AdminAccessRequestStatus.APPROVED, super_admin_uuid, note, now);
    this.messages.push(
      new AdminAccessApprovedEvent({
        request_uuid: this.uuid,
        user_uuid: this.user_uuid,
        decided_by_uuid: super_admin_uuid,
        decided_at: now,
      }),
    );
  }

  reject(super_admin_uuid: string, note: string | undefined, now: Date): void {
    this.decide(AdminAccessRequestStatus.REJECTED, super_admin_uuid, note, now);
    this.messages.push(
      new AdminAccessRejectedEvent({
        request_uuid: this.uuid,
        user_uuid: this.user_uuid,
        decided_by_uuid: super_admin_uuid,
        decided_at: now,
      }),
    );
  }

  /** Someone else's request answers "not found", as for sessions (no IDOR hint). */
  cancel(by_user_uuid: string, now: Date): void {
    if (by_user_uuid !== this.user_uuid) throw new AdminAccessRequestNotFound();
    this.assertPending();

    this.status = AdminAccessRequestStatus.CANCELLED;
    this.decided_at = now;
    this.messages.push(
      new AdminAccessRequestCancelledEvent({
        request_uuid: this.uuid,
        user_uuid: this.user_uuid,
        cancelled_at: now,
      }),
    );
  }

  getMessages(): Array<Command | Event> {
    return this[MESSAGES] || [];
  }

  private decide(
    status: AdminAccessRequestStatus,
    super_admin_uuid: string,
    raw_note: string | undefined,
    now: Date,
  ): void {
    this.assertPending();

    const note = raw_note?.trim() || null;
    if (note && note.length > NOTE_MAX) throw new InvalidDecisionNote(NOTE_MAX);

    this.status = status;
    this.decided_at = now;
    this.decided_by_uuid = super_admin_uuid;
    this.decision_note = note;
  }

  private assertPending(): void {
    if (this.status !== AdminAccessRequestStatus.PENDING) {
      throw new AdminAccessRequestNotPending(this.status);
    }
  }
}
