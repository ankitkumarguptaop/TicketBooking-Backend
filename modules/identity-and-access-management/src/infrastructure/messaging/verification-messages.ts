import { EmailMessage } from '../../domain/messaging/interfaces/email-sender.interface';
import { SmsMessage } from '../../domain/messaging/interfaces/sms-sender.interface';

const BRAND = 'Balcony';

export function verificationEmail(
  to: string,
  code: string,
  ttl_minutes: number,
): EmailMessage {
  return {
    to,
    subject: `${code} is your ${BRAND} verification code`,
    text:
      `Your ${BRAND} verification code is ${code}.\n\n` +
      `It expires in ${ttl_minutes} minutes. ${BRAND} will never ask you for this code.\n` +
      `If you didn't create an account, you can ignore this email.`,
    html:
      `<p>Your ${BRAND} verification code is:</p>` +
      `<p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>` +
      `<p>It expires in ${ttl_minutes} minutes. ${BRAND} will never ask you for this code.</p>` +
      `<p>If you didn't create an account, you can ignore this email.</p>`,
  };
}

export function passwordResetEmail(
  to: string,
  code: string,
  ttl_minutes: number,
): EmailMessage {
  return {
    to,
    subject: `${code} is your ${BRAND} password reset code`,
    text:
      `Your ${BRAND} password reset code is ${code}.\n\n` +
      `It expires in ${ttl_minutes} minutes. ${BRAND} will never ask you for this code.\n` +
      `If you didn't ask to reset your password, ignore this email: your password stays the same.`,
    html:
      `<p>Your ${BRAND} password reset code is:</p>` +
      `<p style="font-size:28px;font-weight:700;letter-spacing:6px">${code}</p>` +
      `<p>It expires in ${ttl_minutes} minutes. ${BRAND} will never ask you for this code.</p>` +
      `<p>If you didn't ask to reset your password, ignore this email: your password stays the same.</p>`,
  };
}

export function verificationSms(
  to: string,
  code: string,
  ttl_minutes: number,
): SmsMessage {
  return {
    to,
    text: `${code} is your ${BRAND} verification code. It expires in ${ttl_minutes} min. Never share it.`,
  };
}
