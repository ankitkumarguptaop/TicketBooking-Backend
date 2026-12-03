import {
  ContactChannel,
  VerificationChannel,
} from '../../domain/verification-code/enums/verification-channel.enum';

/** "an***@example.com" / "********3210": enough to recognise, not to harvest. */
export function maskContact(channel: ContactChannel, contact: string): string {
  if (channel === VerificationChannel.EMAIL) {
    const at = contact.lastIndexOf('@');
    return `${contact.slice(0, Math.min(2, at))}***${contact.slice(at)}`;
  }
  return `${'*'.repeat(Math.max(0, contact.length - 4))}${contact.slice(-4)}`;
}
