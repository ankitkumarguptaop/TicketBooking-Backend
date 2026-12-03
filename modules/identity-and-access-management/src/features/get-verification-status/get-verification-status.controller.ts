import { Controller, Get, Header, UseGuards } from '@nestjs/common';
import { GetUserProfileHandler } from '../get-user-profile/get-user-profile.handler';
import { GetUserProfileQuery } from '../get-user-profile/get-user-profile.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { VerificationStatusTransformer } from '../../infrastructure/http/transformers/verification-status.transformer';
import { VerificationTokenGuard } from '../../infrastructure/http/guards/verification-token.guard';
import { VerifyingUserUuid } from '../../infrastructure/http/decorators/verifying-user-uuid.decorator';

/** What the "verify your account" screen shows before the user can sign in. */
@Controller('auth/verification')
export class GetVerificationStatusController {
  constructor(
    private readonly handler: GetUserProfileHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get('status')
  @Header('Cache-Control', 'no-store')
  @UseGuards(VerificationTokenGuard)
  public async handle(@VerifyingUserUuid() user_uuid: string) {
    const query = new GetUserProfileQuery(user_uuid);
    const userAccount = await this.handler.handle(query);

    return this.resourceManager.item(
      userAccount,
      new VerificationStatusTransformer(),
    );
  }
}
