import { BadRequestException, PipeTransform } from '@nestjs/common';
import {
  ContactChannel,
  VerificationChannel,
} from '../../../domain/verification-code/enums/verification-channel.enum';

/** ":channel" route param: "email" or "phone" (password_reset has its own routes). */
export const parseChannel: PipeTransform<string, ContactChannel> = {
  transform(value: string): ContactChannel {
    if (value === 'email') return VerificationChannel.EMAIL;
    if (value === 'phone') return VerificationChannel.PHONE;
    throw new BadRequestException('channel must be "email" or "phone"');
  },
};
