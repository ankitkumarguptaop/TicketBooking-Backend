import { VerificationChannel } from '../../domain/verification/verification-channel.enum';
import { VerificationCode } from '../../domain/verification/verification-code.aggregate';

/**
 * What one Redis key holds (as JSON). Dates are epoch milliseconds.
 * No `consumedAt`: a consumed code is deleted, so a stored code is never consumed.
 */
export interface VerificationCodeRecord {
  id: string;
  userId: string;
  channel: VerificationChannel;
  destination: string;
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  version: number;
}

export class VerificationCodeMapper {
  static toDomain(record: VerificationCodeRecord): VerificationCode {
    return VerificationCode.rehydrate({
      id: record.id,
      userId: record.userId,
      channel: record.channel,
      destination: record.destination,
      codeHash: record.codeHash,
      createdAt: new Date(record.createdAt),
      expiresAt: new Date(record.expiresAt),
      attempts: record.attempts,
      consumedAt: null,
      version: record.version,
    });
  }

  /** The record to store, carrying the version it will have once written. */
  static toRecord(
    code: VerificationCode,
    version: number,
  ): VerificationCodeRecord {
    return {
      id: code.id,
      userId: code.userId,
      channel: code.channel,
      destination: code.destination,
      codeHash: code.codeHash,
      createdAt: code.createdAt.getTime(),
      expiresAt: code.expiresAt.getTime(),
      attempts: code.attempts,
      version,
    };
  }
}
