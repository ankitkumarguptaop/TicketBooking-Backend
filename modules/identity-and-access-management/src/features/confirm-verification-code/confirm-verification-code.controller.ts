import {
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ConfirmVerificationCodeHandler } from './confirm-verification-code.handler';
import { ConfirmVerificationCodeCommand } from './confirm-verification-code.command';
import { ConfirmVerificationCodeValidator } from './confirm-verification-code.validator';
import { parseChannel } from '../../infrastructure/http/pipes/parse-channel.pipe';
import type { ContactChannel } from '../../domain/verification-code/enums/verification-channel.enum';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { UserAccountTransformer } from '../../infrastructure/http/transformers/user-account.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('users/me/verification')
export class ConfirmVerificationCodeController {
  constructor(
    private readonly handler: ConfirmVerificationCodeHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':channel/confirm')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(AuthenticationGuard)
  public async handle(
    @CurrentUser('user_uuid') user_uuid: string,
    @Param('channel', parseChannel) channel: ContactChannel,
    @Body() body: ConfirmVerificationCodeValidator,
  ) {
    const command = new ConfirmVerificationCodeCommand(
      user_uuid,
      channel,
      body,
    );
    const userAccount = await this.handler.handle(command);

    return this.resourceManager.item(userAccount, new UserAccountTransformer());
  }
}
