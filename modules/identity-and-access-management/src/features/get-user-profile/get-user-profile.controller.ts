import { Controller, Get, UseGuards } from '@nestjs/common';
import { GetUserProfileHandler } from './get-user-profile.handler';
import { GetUserProfileQuery } from './get-user-profile.query';
import { ResourceManager } from 'modules/shared/infrastructure/http/transformers/resource-manager';
import { UserAccountTransformer } from '../../infrastructure/http/transformers/user-account.transformer';
import { AuthenticationGuard } from 'modules/shared/infrastructure/http/guards/authentication.guard';
import { CurrentUser } from 'modules/shared/infrastructure/http/decorators/current-user.decorator';

@Controller('users')
export class GetUserProfileController {
  constructor(
    private readonly handler: GetUserProfileHandler,
    private readonly resourceManager: ResourceManager,
  ) {}

  @Get('me')
  @UseGuards(AuthenticationGuard)
  public async handle(@CurrentUser('user_uuid') user_uuid: string) {
    const query = new GetUserProfileQuery(user_uuid);
    const userAccount = await this.handler.handle(query);

    return this.resourceManager.item(userAccount, new UserAccountTransformer());
  }
}
