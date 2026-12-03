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
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

/** A signed-in user verifying their (new) phone or email. */
@Controller('users/me/verification')
export class SendVerificationCodeController {
  constructor(private readonly handler: SendVerificationCodeHandler) {}

  @Post(':channel/send')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('channel', parseChannel) channel: ContactChannel,
  ) {
    const command = new SendVerificationCodeCommand(user_uuid, channel);
    return this.handler.handle(command);
  }
}
