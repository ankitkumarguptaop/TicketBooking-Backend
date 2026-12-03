import { randomUUID } from 'node:crypto';
import { Event } from 'modules/shared/domain/common/event';
import { Command } from 'modules/shared/domain/common/command';
import { UserRole } from 'modules/shared/domain/authentication/user-role.enum';
import {
  InvalidFullName,
  InvalidPhone,
  SuperAdminRoleImmutable,
  UserAccountIsNotAdmin,
} from './exceptions/exceptions';
import { Email } from './value-objects/email';
import {
  CreateSuperAdminInterface,
  RegisterUserAccountInterface,
  UserAccountDetailsChanges,
} from './interfaces/user-account';
import {
  ContactChannel,
  VerificationChannel,
} from '../verification-code/enums/verification-channel.enum';
import { UserAccountRegisteredEvent } from './events/user-account-registered.event';
import { AdminRoleGrantedEvent } from './events/admin-role-granted.event';
import { AdminRoleRevokedEvent } from './events/admin-role-revoked.event';
import { ContactVerifiedEvent } from './events/contact-verified.event';
import { PasswordChangedEvent } from './events/password-changed.event';

/** Matches the varchar(100) column. */
const FULL_NAME_MAX_LENGTH = 100;
/** Optional "+", then 10-15 digits. */
const PHONE_PATTERN = /^\+?[0-9]{10,15}$/;

const MESSAGES = Symbol('messages');

/**
 * UserAccount aggregate root.
 * Invariants: email is unique (handler check + unique index), new accounts
 * always start as USER, ADMIN only comes from an approved admin-access
 * request, and the one SUPER_ADMIN comes only from the seed command and
 * never changes role.
 */
export class UserAccount {
  [MESSAGES]: Array<Command | Event> = [];

  private get messages(): Array<Command | Event> {
    if (!this[MESSAGES]) this[MESSAGES] = [];
    return this[MESSAGES];
  }

  id: number;
  uuid: string;
  email: string;
  password_hash: string;
  full_name: string;
  /** Digits with an optional leading "+", e.g. "+919876543210". */
  phone: string;
  role: UserRole;
  /** null = not proven yet. A timestamp, not a boolean, so we know WHEN. */
  email_verified_at: Date | null;
  phone_verified_at: Date | null;
  created_at: Date;
  updated_at: Date;

  /**
   * A brand-new account.
   *  - email normalised and shape-checked (Email value object)
   *  - full_name: non-empty after trim, at most 100 chars
   *  - phone: spaces/dashes/brackets stripped, then optional "+" and 10-15 digits
   *  - always starts as USER, with nothing verified: typing an address proves nothing
   * Email uniqueness needs the repository, so the handler checks it first.
   */
  static register(params: RegisterUserAccountInterface): UserAccount {
    const userAccount = UserAccount.build(params, UserRole.USER);
    userAccount.email_verified_at = null;

    userAccount.messages.push(
      new UserAccountRegisteredEvent({
        user_uuid: userAccount.uuid,
        email: userAccount.email,
        registered_at: params.now,
      }),
    );
    return userAccount;
  }

  /**
   * The single SUPER_ADMIN, created only by the seed command. Its email
   * counts as verified: the operator who runs the seed typed it.
   * "Only one super admin" needs the repository, so the handler checks it.
   */
  static createSuperAdmin(params: CreateSuperAdminInterface): UserAccount {
    const userAccount = UserAccount.build(params, UserRole.SUPER_ADMIN);
    userAccount.email_verified_at = params.now;

    userAccount.messages.push(
      new UserAccountRegisteredEvent({
        user_uuid: userAccount.uuid,
        email: userAccount.email,
        registered_at: params.now,
      }),
    );
    return userAccount;
  }

  /**
   * ADMIN after a super admin approved the request. Idempotent, because the
   * consumer that calls it can receive the same message twice. Takes effect
   * in access tokens issued from now on.
   */
  grantAdminRole(now: Date): void {
    if (this.role === UserRole.SUPER_ADMIN) throw new SuperAdminRoleImmutable();
    if (this.role === UserRole.ADMIN) return;

    this.role = UserRole.ADMIN;
    this.messages.push(
      new AdminRoleGrantedEvent({ user_uuid: this.uuid, granted_at: now }),
    );
  }

  /**
   * Back to USER. The consumer of AdminRoleRevoked ends the user's sessions,
   * because their current access token still carries role ADMIN.
   */
  revokeAdminRole(revoked_by_uuid: string, now: Date): void {
    if (this.role === UserRole.SUPER_ADMIN) throw new SuperAdminRoleImmutable();
    if (this.role !== UserRole.ADMIN) throw new UserAccountIsNotAdmin();

    this.role = UserRole.USER;
    this.messages.push(
      new AdminRoleRevokedEvent({
        user_uuid: this.uuid,
        revoked_by_uuid,
        revoked_at: now,
      }),
    );
  }

  /**
   * PATCH /users/me. Only present fields change; everything is validated
   * before anything is assigned, so a bad phone never leaves a half-applied
   * full_name behind. A NEW phone number is unverified again.
   */
  updateDetails(changes: UserAccountDetailsChanges): void {
    const full_name =
      changes.full_name !== undefined
        ? UserAccount.validFullName(changes.full_name)
        : this.full_name;
    const phone =
      changes.phone !== undefined
        ? UserAccount.validPhone(changes.phone)
        : this.phone;

    if (phone !== this.phone) this.phone_verified_at = null;
    this.full_name = full_name;
    this.phone = phone;
  }

  /** The value a code for this channel must be sent to. */
  contactFor(channel: ContactChannel): string {
    return channel === VerificationChannel.EMAIL ? this.email : this.phone;
  }

  isVerified(channel: ContactChannel): boolean {
    return channel === VerificationChannel.EMAIL
      ? this.email_verified_at !== null
      : this.phone_verified_at !== null;
  }

  /**
   * The user proved they own this contact. Idempotent: the first proof's
   * timestamp is kept and no second event is raised. The caller checks the
   * code (VerificationCode.verify) first.
   */
  markVerified(channel: ContactChannel, now: Date): void {
    if (this.isVerified(channel)) return;

    if (channel === VerificationChannel.EMAIL) {
      this.email_verified_at = now;
    } else {
      this.phone_verified_at = now;
    }
    this.messages.push(
      new ContactVerifiedEvent({
        user_uuid: this.uuid,
        channel,
        verified_at: now,
      }),
    );
  }

  /**
   * New password after a reset or change code. The code went to the email,
   * so using it also proves the email. Revoking sessions is the handler's
   * job (another aggregate).
   */
  resetPassword(new_password_hash: string, now: Date): void {
    this.password_hash = new_password_hash;
    this.messages.push(
      new PasswordChangedEvent({ user_uuid: this.uuid, changed_at: now }),
    );
    this.markVerified(VerificationChannel.EMAIL, now);
  }

  getMessages(): Array<Command | Event> {
    return this[MESSAGES] || [];
  }

  private static build(
    params: RegisterUserAccountInterface,
    role: UserRole,
  ): UserAccount {
    const userAccount = new UserAccount();

    userAccount.uuid = randomUUID();
    userAccount.email = Email.create(params.email).value;
    userAccount.password_hash = params.password_hash;
    userAccount.full_name = UserAccount.validFullName(params.full_name);
    userAccount.phone = UserAccount.validPhone(params.phone);
    userAccount.role = role;
    userAccount.phone_verified_at = null;
    userAccount.created_at = params.now;
    userAccount.updated_at = params.now;

    return userAccount;
  }

  private static validFullName(raw: string): string {
    const full_name = (raw ?? '').trim();
    if (full_name.length === 0 || full_name.length > FULL_NAME_MAX_LENGTH) {
      throw new InvalidFullName(FULL_NAME_MAX_LENGTH);
    }
    return full_name;
  }

  private static validPhone(raw: string): string {
    const phone = (raw ?? '').replace(/[\s\-()]/g, '');
    if (!PHONE_PATTERN.test(phone)) throw new InvalidPhone(raw);
    return phone;
  }
}
