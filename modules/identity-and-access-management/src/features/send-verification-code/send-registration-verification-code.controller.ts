import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SendVerificationCodeHandler } from './send-verification-code.handler';
import { SendVerificationCodeCommand } from './send-verification-code.command';
import { parseChannel } from '../../infrastructure/http/pipes/parse-channel.pipe';
import type { ContactChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import { VerificationTokenGuard } from '../../infrastructure/http/guards/verification-token.guard';
import { VerifyingUserUuid } from '../../infrastructure/http/decorators/verifying-user-uuid.decorator';

/** Right after sign-up, before the user can sign in (verification cookie, no session). */
@Controller('auth/verification')
export class SendRegistrationVerificationCodeController {
  constructor(private readonly handler: SendVerificationCodeHandler) {}

  @Post(':channel/send')
  @HttpCode(HttpStatus.OK)
  @UseGuards(VerificationTokenGuard)
  public async handle(
    @VerifyingUserUuid() user_uuid: string,
    @Param('channel', parseChannel) channel: ContactChannel,
  ) {
    const command = new SendVerificationCodeCommand(user_uuid, channel);
    return this.handler.handle(command);
  }
}
