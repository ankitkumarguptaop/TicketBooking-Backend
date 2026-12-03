export const OTP_CODEC = Symbol('OTP_CODEC');

export interface GeneratedOtp {
  code: string;
  hash: string;
}

/** Generates 6-digit codes and hashes them (HMAC) bound to a scope. */
export interface OtpCodec {
  generate(scope: string): GeneratedOtp;
  hash(scope: string, code: string): string;
}

/** A code for one user and channel can't be replayed for another. */
export function otpScope(user_uuid: string, channel: string): string {
  return `${user_uuid}:${channel}`;
}
