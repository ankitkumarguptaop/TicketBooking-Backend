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
import { VerificationStatusTransformer } from '../../infrastructure/http/transformers/verification-status.transformer';
import { VerificationTokenGuard } from '../../infrastructure/http/guards/verification-token.guard';
import { VerifyingUserUuid } from '../../infrastructure/http/decorators/verifying-user-uuid.decorator';

/** Not signed in: answers only the verification status, never the full profile. */
@Controller('auth/verification')
export class ConfirmRegistrationVerificationCodeController {
  constructor(
    private readonly handler: ConfirmVerificationCodeHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Post(':channel/confirm')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @UseGuards(VerificationTokenGuard)
  public async handle(
    @VerifyingUserUuid() user_uuid: string,
    @Param('channel', parseChannel) channel: ContactChannel,
    @Body() body: ConfirmVerificationCodeValidator,
  ) {
    const command = new ConfirmVerificationCodeCommand(
      user_uuid,
      channel,
      body,
    );
    const userAccount = await this.handler.handle(command);

    return this.resourceManager.item(
      userAccount,
      new VerificationStatusTransformer(),
    );
  }
}
